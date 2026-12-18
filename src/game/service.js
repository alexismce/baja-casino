// Stateless game-service helpers extracted from the app composition root.
//
// These functions are pure (or take their state explicitly) so they can be
// tested in isolation and reused by both the HTTP API handlers and the
// Socket.IO game socket handlers without either layer owning the session store.

import { THEMED_SLOT_IDS, getSlotPaylineCount, isSlotGameId } from "../rng/slots.js";
import { MAX_BET, ACHIEVEMENTS } from "../config.js";
import {
  BACCARAT_CHOICES,
  CRAPS_CHOICES,
  THREECARD_CHOICES,
  normalizeRouletteChoices,
} from "../table-games.js";

/**
 * Return the slot heat/progress for a scope, defaulting to a fresh streak and empty machineStates.
 * @param {string} scopeId
 * @param {Map<string, { streak?: number, freeSpins?: number, machineStates?: Record<string, any> }>} heatMap
 * @returns {{ streak: number, freeSpins: number, machineStates: Record<string, any> }}
 */
export function getSlotHeat(scopeId, heatMap) {
  const entry = heatMap.get(scopeId);
  if (!entry) {
    return { streak: 0, freeSpins: 0, machineStates: {} };
  }
  return {
    streak: entry.streak ?? 0,
    freeSpins: entry.freeSpins ?? 0,
    machineStates:
      entry.machineStates && typeof entry.machineStates === "object"
        ? entry.machineStates
        : {},
  };
}

/**
 * Return persisted per-machine slot state (such as 1-spin frozen wilds) for a scope and cabinet id.
 * @param {string} scopeId
 * @param {string} gameId
 * @param {Map<string, { streak?: number, freeSpins?: number, machineStates?: Record<string, any> }>} heatMap
 * @returns {Record<string, any> | null}
 */
export function getMachineSlotState(scopeId, gameId, heatMap) {
  const progress = getSlotHeat(scopeId, heatMap);
  return progress.machineStates?.[gameId] ?? null;
}

/**
 * Update streak, remaining free spins, and per-machine state after a themed slot spin.
 */
export function updateSlotHeatAfterSpin({
  scopeId,
  gameId,
  heatMap,
  payout = 0,
  usingFreeSpin = false,
  result = {},
  maxScopes = 2000,
}) {
  const current = getSlotHeat(scopeId, heatMap);
  const nextStreak = payout > 0 ? current.streak + 1 : 0;
  const nextFreeSpins = Math.max(
    0,
    current.freeSpins - (usingFreeSpin ? 1 : 0) + (result?.freeSpinsAwarded || 0),
  );
  const nextMachineStates = { ...(current.machineStates || {}) };
  if (Array.isArray(result?.nextFrozenWilds)) {
    nextMachineStates[gameId] = {
      ...(nextMachineStates[gameId] || {}),
      frozenWilds: result.nextFrozenWilds,
    };
  }
  if (heatMap.size > maxScopes) {
    const firstKey = heatMap.keys().next().value;
    if (firstKey) heatMap.delete(firstKey);
  }
  const updated = {
    streak: nextStreak,
    freeSpins: nextFreeSpins,
    machineStates: nextMachineStates,
  };
  heatMap.set(scopeId, updated);
  return updated;
}

/**
 * Extract and validate a request id from a game command input.
 * @param {unknown} input
 * @returns {string | null}
 */
export function requestIdFrom(input) {
  return typeof input?.requestId === "string" &&
    /^[\w-]{1,64}$/.test(input.requestId)
    ? input.requestId
    : null;
}

/**
 * Translate achievement ids into their display titles.
 * @param {string[]} ids
 * @param {Record<string, { title: string }>} [achievements]
 * @returns {string[]}
 */
export function achievementLabels(ids = [], achievements = ACHIEVEMENTS) {
  return ids
    .filter((id) => achievements[id])
    .map((id) => achievements[id].title);
}

/**
 * Validate an instant-game play request against the session balance and rules.
 * @param {unknown} input
 * @param {number} balance
 * @param {number} [freeSpins]
 * @returns {string | null} null when the request is valid, otherwise an error message.
 */
export function validatePlayRequest(input, balance, freeSpins = 0) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return "Provide a valid game request.";
  }

  if (input.game === "blackjack") {
    return "Blackjack uses the persistent deal/action flow; do not use /api/play or place_bet.";
  }

  if (
    ![
      "slots",
      "fortune-slots",
      ...THEMED_SLOT_IDS,
      "roulette",
      "baccarat",
      "craps",
      "threecard",
      "coin",
      "dice",
      "crash",
      "plinko",
      "wheel",
      "scratch",
    ].includes(input.game)
  ) {
    return "Choose a supported game.";
  }

  if (
    input.currency !== undefined &&
    !["USD", "MXN"].includes(String(input.currency).toUpperCase())
  ) {
    return "Choose a supported reward currency (USD or MXN).";
  }

  const isSlots = isSlotGameId(input.game);
  const slotPaylineCount = isSlots ? getSlotPaylineCount(input.game) : 0;
  const maximumBet = isSlots ? 10 : MAX_BET;
  if (
    !Number.isSafeInteger(input.bet) ||
    input.bet < 1 ||
    input.bet > maximumBet
  ) {
    return isSlots
      ? "Slot line bet must be a whole number from 1 to 10 credits."
      : `Bet must be a whole number from 1 to ${MAX_BET}.`;
  }

  let roulettePickCount = 1;
  if (input.game === "roulette") {
    try {
      roulettePickCount = normalizeRouletteChoices(input.choice).picks.length;
    } catch (error) {
      return error.message;
    }
  }

  const isThemedSlot = THEMED_SLOT_IDS.includes(input.game);
  const usingFreeSpin = Boolean(input.useFreeSpin) && isThemedSlot;
  if (usingFreeSpin) {
    if (freeSpins < 1) {
      return "No free bonus spins remaining.";
    }
  } else {
    const totalBet = isSlots
      ? input.bet * slotPaylineCount
      : input.game === "roulette"
        ? input.bet * roulettePickCount
        : input.bet;
    if (
      input.game === "roulette" &&
      roulettePickCount > 1 &&
      totalBet > MAX_BET
    ) {
      return `Your total roulette wager (${input.bet} × ${roulettePickCount} = ${totalBet} credits) exceeds the ${MAX_BET} credit maximum bet.`;
    }
    if (totalBet > balance) {
      return isSlots
        ? `Your total slot wager across ${slotPaylineCount} paylines cannot exceed your balance.`
        : input.game === "roulette" && roulettePickCount > 1
          ? `Your total roulette wager (${input.bet} × ${roulettePickCount} = ${totalBet} credits) cannot exceed your balance.`
          : "Your bet cannot exceed your balance.";
    }
  }
  if (
    input.game === "baccarat" &&
    !BACCARAT_CHOICES.includes(String(input.choice || "").toLowerCase())
  ) {
    return "Choose player, banker, or tie for Baccarat.";
  }
  if (
    input.game === "craps" &&
    !CRAPS_CHOICES.includes(String(input.choice || "").toLowerCase())
  ) {
    return "Choose pass, field, any7, yo11, or snakeeyes for Craps.";
  }
  if (
    input.game === "threecard" &&
    !THREECARD_CHOICES.includes(String(input.choice || "ante").toLowerCase())
  ) {
    return "Choose ante or pairplus for Three Card Poker.";
  }
  if (input.game === "coin" && !["heads", "tails"].includes(input.choice)) {
    return "Choose heads or tails.";
  }
  if (
    input.game === "dice" &&
    (!Number.isInteger(input.choice) || input.choice < 1 || input.choice > 6)
  ) {
    return "Choose a die face from 1 to 6.";
  }
  if (input.game === "crash") {
    const choice = input.choice;
    if (!choice || typeof choice !== "object" || Array.isArray(choice)) {
      return "Provide a valid cash-out multiplier for Crash.";
    }
    const rawTarget =
      choice.autoCashout !== undefined && choice.autoCashout !== null
        ? choice.autoCashout
        : choice.cashoutMultiplier;
    const target = Number(rawTarget);
    if (!Number.isFinite(target) || target <= 1 || target > 100) {
      return "Crash cash-out multiplier must be between 1.01 and 100.";
    }
  }
  if (input.game === "plinko" && input.choice !== undefined) {
    const choice = input.choice;
    if (!choice || typeof choice !== "object" || Array.isArray(choice)) {
      return "Provide a valid Plinko configuration.";
    }
    if (choice.risk !== undefined && !["low", "medium", "high"].includes(String(choice.risk))) {
      return "Choose low, medium, or high risk for Plinko.";
    }
    if (choice.rows !== undefined) {
      const rows = Number(choice.rows);
      if (!Number.isInteger(rows) || rows < 4 || rows > 16) {
        return "Plinko rows must be a whole number from 4 to 16.";
      }
    }
  }
  if (!requestIdFrom(input))
    return "Provide a valid requestId for this game command.";

  return null;
}
