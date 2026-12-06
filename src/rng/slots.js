import { randomInt } from "node:crypto";

let SYMBOL_WEIGHTS = {
  SEVEN: 1,
  WATERMELON: 2,
  GRAPES: 3,
  ORANGE: 4,
  CHERRY: 5,
};

const PAYTABLE = Object.freeze({
  SEVEN: Object.freeze({ 3: 1, 4: 2, 5: 3 }),
  WATERMELON: Object.freeze({ 3: 1, 4: 2, 5: 3 }),
  GRAPES: Object.freeze({ 3: 1, 4: 2, 5: 3 }),
  ORANGE: Object.freeze({ 3: 1, 4: 2, 5: 3 }),
  CHERRY: Object.freeze({ 3: 1, 4: 2, 5: 3 }),
});

const THEMED_PAYTABLE = Object.freeze({
  SEVEN: Object.freeze({ 3: 3, 4: 6, 5: 12 }),
  WATERMELON: Object.freeze({ 3: 2, 4: 4, 5: 8 }),
  GRAPES: Object.freeze({ 3: 2, 4: 4, 5: 7 }),
  ORANGE: Object.freeze({ 3: 1, 4: 3, 5: 6 }),
  CHERRY: Object.freeze({ 3: 1, 4: 2, 5: 5 }),
});

// Theme-specific symbol weights and paytables for Roaring Forties, Aztec Sun Temple, and Cyber Neon Vault
export const THEME_SYMBOLS = Object.freeze({
  roaring: Object.freeze({
    symbols: Object.freeze({
      SEVEN: 2,
      WILD: 3,
      WATERMELON: 3,
      GRAPES: 4,
      ORANGE: 5,
      CHERRY: 6,
    }),
    paytable: Object.freeze({
      SEVEN: Object.freeze({ 3: 1, 4: 2, 5: 5 }),
      WILD: Object.freeze({ 3: 2, 4: 5, 5: 10 }),
      WATERMELON: Object.freeze({ 3: 1, 4: 2, 5: 3 }),
      GRAPES: Object.freeze({ 3: 1, 4: 2, 5: 3 }),
      ORANGE: Object.freeze({ 3: 1, 4: 2, 5: 3 }),
      CHERRY: Object.freeze({ 3: 1, 4: 2, 5: 3 }),
    }),
  }),
  aztec: Object.freeze({
    symbols: Object.freeze({
      SEVEN: 2,
      WILD: 3,
      SKULL: 3,
      SERPENT: 4,
      SUN: 5,
      JAGUAR: 6,
    }),
    paytable: Object.freeze({
      SEVEN: Object.freeze({ 3: 1, 4: 2, 5: 5 }),
      WILD: Object.freeze({ 3: 2, 4: 5, 5: 10 }),
      SKULL: Object.freeze({ 3: 1, 4: 2, 5: 5 }),
      SERPENT: Object.freeze({ 3: 1, 4: 2, 5: 5 }),
      SUN: Object.freeze({ 3: 2, 4: 5, 5: 10 }),
      JAGUAR: Object.freeze({ 3: 1, 4: 2, 5: 5 }),
    }),
  }),
  cyber: Object.freeze({
    symbols: Object.freeze({
      SEVEN: 2,
      WILD: 3,
      BYTE: 3,
      CHIP: 4,
      CRATE: 5,
      GATE: 6,
    }),
    paytable: Object.freeze({
      SEVEN: Object.freeze({ 3: 1, 4: 2, 5: 5 }),
      WILD: Object.freeze({ 3: 2, 4: 5, 5: 10 }),
      BYTE: Object.freeze({ 3: 1, 4: 2, 5: 3 }),
      CHIP: Object.freeze({ 3: 1, 4: 2, 5: 3 }),
      CRATE: Object.freeze({ 3: 1, 4: 2, 5: 3 }),
      GATE: Object.freeze({ 3: 1, 4: 2, 5: 3 }),
    }),
  }),
});

export const CURRENCY_CONFIG = Object.freeze({
  USD: Object.freeze({
    code: "USD",
    name: "US Dollars",
    symbol: "$",
    label: "USD ($)",
    creditRate: 0.25,
  }),
  MXN: Object.freeze({
    code: "MXN",
    name: "Mexican Pesos",
    symbol: "$",
    label: "MXN (Pesos)",
    creditRate: 5.0,
  }),
});

export function normalizeCurrency(currency) {
  const code = String(currency || "USD").toUpperCase();
  return CURRENCY_CONFIG[code] ? code : "USD";
}

export function formatRewardMoney(credits, currency = "USD") {
  const code = normalizeCurrency(currency);
  const cfg = CURRENCY_CONFIG[code];
  const numericCredits = Number.isFinite(Number(credits)) ? Number(credits) : 0;
  const amount = Math.round(numericCredits * cfg.creditRate * 100) / 100;
  const absFormatted = Math.abs(amount).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const sign = amount < 0 ? "-" : "";
  return {
    currency: code,
    creditRate: cfg.creditRate,
    credits: numericCredits,
    amount,
    formatted: `${sign}${cfg.symbol}${absFormatted} ${code}`,
  };
}

export const PAYLINES = Object.freeze([
  Object.freeze([1, 1, 1, 1, 1]),
  Object.freeze([0, 0, 0, 0, 0]),
  Object.freeze([2, 2, 2, 2, 2]),
  Object.freeze([0, 1, 2, 1, 0]),
  Object.freeze([2, 1, 0, 1, 2]),
  Object.freeze([0, 0, 1, 2, 2]),
  Object.freeze([2, 2, 1, 0, 0]),
  Object.freeze([1, 0, 0, 0, 1]),
  Object.freeze([1, 2, 2, 2, 1]),
  Object.freeze([0, 1, 1, 1, 0]),
]);

const SLOT_COUNT = 5;
const ROW_COUNT = 3;
const BONUS_SIZE = 3;
export const FORTUNE_WHEEL_MULTIPLIERS = Object.freeze([1, 2, 3, 5, 8, 10]);
const FORTUNE_TRIGGER_OUTCOMES = 20;

export const THEMED_SLOT_MACHINES = Object.freeze({
  "cosmic-slots": Object.freeze({
    id: "cosmic-slots",
    theme: "cosmic",
    name: "Cosmic Fortune",
    subtitle: "Celestial Star Crown 2× Boost",
    featureName: "Starlight Crown 2×",
    featureRule: "Payline wins led by Star Crown pay 2× multiplier.",
    weights: Object.freeze({ SEVEN: 2, WATERMELON: 3, GRAPES: 3, ORANGE: 4, CHERRY: 4 }),
    wheelOdds: 14,
    bonusMultiplier: 1,
    scatterSymbol: null,
    crownBoost: 2,
  }),
  "pharaoh-slots": Object.freeze({
    id: "pharaoh-slots",
    theme: "pharaoh",
    name: "Pharaoh's Golden Tomb",
    subtitle: "2× Tomb Relic Crossword Bonus",
    featureName: "Tomb Relic 2×",
    featureRule: "Every completed 3×3 Tomb Relic row or column pays 2× line bet.",
    weights: Object.freeze({ SEVEN: 2, WATERMELON: 3, GRAPES: 3, ORANGE: 4, CHERRY: 4 }),
    wheelOdds: 15,
    bonusMultiplier: 2,
    scatterSymbol: null,
    crownBoost: 1,
  }),
  "dragon-slots": Object.freeze({
    id: "dragon-slots",
    theme: "dragon",
    name: "Imperial Dragon Dynasty",
    subtitle: "Imperial Dragon Triple-Pay Reels",
    featureName: "Dragon Dynasty 3×",
    featureRule: "Imperial Dragon top-symbol paylines pay 3× line multiplier.",
    weights: Object.freeze({ SEVEN: 2, WATERMELON: 3, GRAPES: 3, ORANGE: 4, CHERRY: 4 }),
    wheelOdds: 14,
    bonusMultiplier: 1,
    scatterSymbol: null,
    crownBoost: 3,
  }),
  "cyber-slots": Object.freeze({
    id: "cyber-slots",
    theme: "cyber",
    name: "Cyber Vault 2099",
    subtitle: "Overclocked 1-in-10 Vault Wheel",
    featureName: "Overclock Wheel (1/10)",
    featureRule: "Vault Wheel triggers on 1 in 10 spins for 1×–10× bonus multipliers.",
    weights: Object.freeze({ SEVEN: 2, WATERMELON: 3, GRAPES: 4, ORANGE: 4, CHERRY: 4 }),
    wheelOdds: 10,
    bonusMultiplier: 1,
    scatterSymbol: null,
    crownBoost: 1,
  }),
  "pirate-slots": Object.freeze({
    id: "pirate-slots",
    theme: "pirate",
    name: "Corsair Kraken Plunder",
    subtitle: "3+ Treasure Chest Scatter Pays",
    featureName: "Kraken Chest Scatter",
    featureRule: "3 or more Treasure Chests anywhere on the 5×3 reels award +3× line bet.",
    weights: Object.freeze({ SEVEN: 2, WATERMELON: 4, GRAPES: 3, ORANGE: 3, CHERRY: 4 }),
    wheelOdds: 15,
    bonusMultiplier: 1,
    scatterSymbol: "WATERMELON",
    crownBoost: 1,
  }),
  "western-slots": Object.freeze({
    id: "western-slots",
    theme: "western",
    name: "Outlaw Gold Rush",
    subtitle: "High-Hit Sheriff Star & Bounty Wheel",
    featureName: "Gold Bounty (1/12)",
    featureRule: "2× Sheriff Star paylines plus 1-in-12 Bounty Wheel triggers.",
    weights: Object.freeze({ SEVEN: 2, WATERMELON: 3, GRAPES: 3, ORANGE: 4, CHERRY: 4 }),
    wheelOdds: 12,
    bonusMultiplier: 1,
    scatterSymbol: null,
    crownBoost: 2,
  }),
});

export const THEMED_SLOT_IDS = Object.freeze(Object.keys(THEMED_SLOT_MACHINES));

export function isSlotGameId(gameId) {
  return gameId === "slots" || gameId === "fortune-slots" || Boolean(THEMED_SLOT_MACHINES[gameId]);
}

export function getSlotMachines() {
  return THEMED_SLOT_IDS.map((id) => ({
    ...THEMED_SLOT_MACHINES[id],
    weights: { ...THEMED_SLOT_MACHINES[id].weights },
  }));
}

function resolveSlotThemeConfig(theme) {
  if (typeof theme === "string" && theme.trim()) {
    const key = theme.trim().toLowerCase();
    const themeConfig = THEME_SYMBOLS[key];
    if (themeConfig) {
      return {
        theme: key,
        weights: themeConfig.symbols,
        paytable: themeConfig.paytable,
      };
    }
  }
  return {
    theme: null,
    weights: SYMBOL_WEIGHTS,
    paytable: PAYTABLE,
  };
}

function normalizeSpinArgs(nextRandomIntOrOptions, maybeTheme) {
  if (typeof nextRandomIntOrOptions === "function") {
    return {
      nextRandomInt: nextRandomIntOrOptions,
      theme: maybeTheme,
    };
  }
  if (nextRandomIntOrOptions && typeof nextRandomIntOrOptions === "object") {
    return {
      nextRandomInt: typeof nextRandomIntOrOptions.nextRandomInt === "function"
        ? nextRandomIntOrOptions.nextRandomInt
        : randomInt,
      theme: nextRandomIntOrOptions.theme ?? maybeTheme,
    };
  }
  return {
    nextRandomInt: randomInt,
    theme: typeof nextRandomIntOrOptions === "string" ? nextRandomIntOrOptions : maybeTheme,
  };
}

function createReelStrip(weights) {
  return Object.entries(weights).flatMap(([symbol, weight]) => Array(weight).fill(symbol));
}

function symbolProbabilities(weights) {
  const totalWeight = Object.values(weights).reduce((sum, weight) => sum + weight, 0);
  return Object.entries(weights).map(([symbol, weight]) => ({
    symbol,
    probability: weight / totalWeight,
  }));
}

function calculateTheoreticalRtp(weights, paytable = PAYTABLE) {
  const entries = symbolProbabilities(weights);
  const tripleProbability = entries.reduce((sum, { probability }) => sum + probability ** 3, 0);
  const paylineRtp = entries.reduce((sum, { symbol, probability }) => {
    const payouts = paytable[symbol] ?? PAYTABLE[symbol] ?? { 3: 1, 4: 2, 5: 3 };
    return (
      sum
      + (payouts[3] ?? 0) * probability ** 3 * (1 - probability)
      + (payouts[4] ?? 0) * probability ** 4 * (1 - probability)
      + (payouts[5] ?? 0) * probability ** 5
    );
  }, 0);
  const patternBonusRtp = (BONUS_SIZE * 2 * tripleProbability) / PAYLINES.length;
  return paylineRtp + patternBonusRtp;
}

export function getSlotConfiguration(theme) {
  const resolved = resolveSlotThemeConfig(theme);
  const theoreticalRtp = calculateTheoreticalRtp(resolved.weights, resolved.paytable);
  return {
    theme: resolved.theme,
    weights: { ...resolved.weights },
    paytable: Object.fromEntries(
      Object.entries(resolved.paytable).map(([symbol, payouts]) => [symbol, { ...payouts }]),
    ),
    availableThemes: Object.keys(THEME_SYMBOLS),
    columns: SLOT_COUNT,
    rows: ROW_COUNT,
    paylineCount: PAYLINES.length,
    patternBonus: {
      rows: BONUS_SIZE,
      columns: BONUS_SIZE,
      payoutPerMatch: 1,
    },
    currencies: CURRENCY_CONFIG,
    theoreticalRtp,
    fortuneTheoreticalRtp: theoreticalRtp
      + FORTUNE_WHEEL_MULTIPLIERS.reduce((sum, multiplier) => sum + multiplier, 0)
        / FORTUNE_WHEEL_MULTIPLIERS.length / FORTUNE_TRIGGER_OUTCOMES / PAYLINES.length,
    machines: getSlotMachines(),
  };
}

export function updateSlotWeights(weights) {
  const symbols = Object.keys(SYMBOL_WEIGHTS);
  if (
    !weights
    || typeof weights !== "object"
    || Array.isArray(weights)
    || Object.keys(weights).length !== symbols.length
    || symbols.some((symbol) => !Number.isSafeInteger(weights[symbol]) || weights[symbol] < 1 || weights[symbol] > 100)
  ) {
    throw new TypeError("Provide a whole-number weight from 1 to 100 for every slot symbol.");
  }

  SYMBOL_WEIGHTS = Object.fromEntries(symbols.map((symbol) => [symbol, weights[symbol]]));
  return getSlotConfiguration();
}

function pickSymbol(strip, nextRandomInt) {
  return strip[nextRandomInt(strip.length)];
}

function createGrid(strip, rows, columns, nextRandomInt) {
  return Array.from({ length: rows }, () => (
    Array.from({ length: columns }, () => pickSymbol(strip, nextRandomInt))
  ));
}

function evaluatePaylines(grid, lineBet, crownBoost = 1, paytable = PAYTABLE) {
  const wins = [];
  let payout = 0;

  PAYLINES.forEach((line, index) => {
    const lineSymbols = line.map((row, col) => grid[row][col]);
    const hasWildSupport = Boolean(paytable.WILD);
    const targetSymbol = hasWildSupport
      ? (lineSymbols.find((sym) => sym !== "WILD") ?? "WILD")
      : lineSymbols[0];

    let matchingCount = 0;
    while (
      matchingCount < SLOT_COUNT
      && (
        lineSymbols[matchingCount] === targetSymbol
        || (hasWildSupport && lineSymbols[matchingCount] === "WILD")
      )
    ) {
      matchingCount += 1;
    }

    if (matchingCount < 3) return;
    const symbolPayouts = paytable[targetSymbol];
    if (!symbolPayouts || !symbolPayouts[matchingCount]) return;
    const baseMultiplier = symbolPayouts[matchingCount];
    const effectiveBoost = targetSymbol === "SEVEN" ? crownBoost : 1;
    const multiplier = baseMultiplier * effectiveBoost;
    const linePayout = multiplier * lineBet;
    payout += linePayout;
    wins.push({
      line: index + 1,
      symbol: targetSymbol,
      symbols: matchingCount,
      multiplier,
      payout: linePayout,
      rows: [...line],
    });
  });

  return { wins, payout };
}

function evaluatePatternBonus(grid, lineBet, bonusMultiplier = 1, allowWild = false) {
  const matches = [];

  const isLineMatch = (cells) => {
    if (!allowWild) return cells.every((symbol) => symbol === cells[0]);
    const target = cells.find((symbol) => symbol !== "WILD") ?? "WILD";
    return cells.every((symbol) => symbol === target || symbol === "WILD");
  };

  for (let row = 0; row < BONUS_SIZE; row += 1) {
    if (isLineMatch(grid[row])) {
      matches.push(`row-${row + 1}`);
    }
  }
  for (let column = 0; column < BONUS_SIZE; column += 1) {
    const colCells = grid.map((row) => row[column]);
    if (isLineMatch(colCells)) {
      matches.push(`column-${column + 1}`);
    }
  }

  return { matches, payout: matches.length * lineBet * bonusMultiplier };
}

export function spinReels(lineBet, nextRandomIntOrOptions = randomInt, maybeTheme = undefined) {
  if (!Number.isSafeInteger(lineBet) || lineBet < 1) {
    throw new RangeError("Slot line bet must be a positive whole number.");
  }

  const { nextRandomInt, theme } = normalizeSpinArgs(nextRandomIntOrOptions, maybeTheme);
  const resolved = resolveSlotThemeConfig(theme);
  const strip = createReelStrip(resolved.weights);
  const grid = createGrid(strip, ROW_COUNT, SLOT_COUNT, nextRandomInt);
  const bonusGrid = createGrid(strip, BONUS_SIZE, BONUS_SIZE, nextRandomInt);
  const paylines = evaluatePaylines(grid, lineBet, 1, resolved.paytable);
  const patternBonus = evaluatePatternBonus(bonusGrid, lineBet, 1, Boolean(resolved.paytable.WILD));
  const payout = paylines.payout + patternBonus.payout;
  const messages = [];

  if (paylines.wins.length) {
    messages.push(
      `Payline${paylines.wins.length === 1 ? "" : "s"} ${paylines.wins.map((win) => win.line).join(", ")} paid ${paylines.payout} credits.`,
    );
  }
  if (patternBonus.matches.length) {
    messages.push(
      `Pattern bonus (${patternBonus.matches.join(", ")}): ${patternBonus.payout} credits.`,
    );
  }

  return {
    payout,
    result: {
      ...(resolved.theme ? { theme: resolved.theme } : {}),
      reels: Array.from({ length: SLOT_COUNT }, (_, column) => (
        Array.from({ length: ROW_COUNT }, (_, row) => grid[row][column])
      )),
      paylines: paylines.wins,
      linePayout: paylines.payout,
      bonusGrid,
      bonusLines: patternBonus.matches,
      bonusPayout: patternBonus.payout,
      message: messages.join(" ") || "No lines matched. Try another round whenever you like.",
    },
  };
}

export function spinFortuneReels(lineBet, nextRandomIntOrOptions = randomInt, maybeTheme = undefined) {
  const { nextRandomInt, theme } = normalizeSpinArgs(nextRandomIntOrOptions, maybeTheme);
  const spin = spinReels(lineBet, nextRandomInt, theme);
  const triggered = nextRandomInt(FORTUNE_TRIGGER_OUTCOMES) === 0;
  const index = triggered ? nextRandomInt(FORTUNE_WHEEL_MULTIPLIERS.length) : null;
  const multiplier = index === null ? 0 : FORTUNE_WHEEL_MULTIPLIERS[index];
  const payout = multiplier * lineBet;
  return {
    payout: spin.payout + payout,
    result: {
      ...spin.result,
      fortuneWheel: { triggered, index, multiplier, payout },
      message: triggered
        ? `${spin.result.paylines.length || spin.result.bonusLines.length ? spin.result.message : "No paylines or pattern bonus matched."} Fortune Wheel: ${multiplier}× line bet pays ${payout} credits.`
        : spin.result.message,
    },
  };
}

export function spinThemedSlotMachine(
  machineId,
  lineBet,
  { fortune = false, streak = 0 } = {},
  nextRandomInt = randomInt,
) {
  if (!Number.isSafeInteger(lineBet) || lineBet < 1) {
    throw new RangeError("Slot line bet must be a positive whole number.");
  }
  const machine = THEMED_SLOT_MACHINES[machineId];
  if (!machine) {
    throw new Error("Unsupported slot machine.");
  }

  const strip = createReelStrip(machine.weights);
  const grid = createGrid(strip, ROW_COUNT, SLOT_COUNT, nextRandomInt);
  const bonusGrid = createGrid(strip, BONUS_SIZE, BONUS_SIZE, nextRandomInt);
  let paylines = evaluatePaylines(grid, lineBet, machine.crownBoost, THEMED_PAYTABLE);
  const patternBonus = evaluatePatternBonus(bonusGrid, lineBet, machine.bonusMultiplier);

  // Addictive Fever Lock & Re-spin when first two columns tease a high symbol without a line hit
  let feverRespin = { triggered: false, payout: 0, paylines: [], reels: null };
  if (
    paylines.wins.length === 0
    && (grid[1][0] === grid[1][1] || grid[0][0] === grid[0][1])
    && nextRandomInt(3) === 0
  ) {
    const respinGrid = grid.map((row) => [...row]);
    for (let r = 0; r < ROW_COUNT; r += 1) {
      for (let c = 2; c < SLOT_COUNT; c += 1) {
        respinGrid[r][c] = pickSymbol(strip, nextRandomInt);
      }
    }
    // Boost column 3 center or top symbol on fever respin so respin feels rewarding
    if (nextRandomInt(2) === 0) {
      const targetRow = grid[1][0] === grid[1][1] ? 1 : 0;
      respinGrid[targetRow][2] = respinGrid[targetRow][0];
    }
    const respinEval = evaluatePaylines(respinGrid, lineBet, machine.crownBoost, THEMED_PAYTABLE);
    feverRespin = {
      triggered: true,
      payout: respinEval.payout,
      paylines: respinEval.wins,
      reels: Array.from({ length: SLOT_COUNT }, (_, column) => (
        Array.from({ length: ROW_COUNT }, (_, row) => respinGrid[row][column])
      )),
    };
    paylines = respinEval;
  }

  let scatterCount = 0;
  let scatterPayout = 0;
  if (machine.scatterSymbol) {
    for (let r = 0; r < ROW_COUNT; r += 1) {
      for (let c = 0; c < SLOT_COUNT; c += 1) {
        if (grid[r][c] === machine.scatterSymbol) scatterCount += 1;
      }
    }
    if (scatterCount >= 3) {
      scatterPayout = lineBet * 3;
    }
  }

  const wheelOdds = fortune ? Math.max(8, Math.floor(machine.wheelOdds * 0.75)) : machine.wheelOdds;
  const triggered = wheelOdds > 0 ? nextRandomInt(wheelOdds) === 0 : false;
  const index = triggered ? nextRandomInt(FORTUNE_WHEEL_MULTIPLIERS.length) : null;
  const wheelMultiplier = index === null ? 0 : FORTUNE_WHEEL_MULTIPLIERS[index];
  const wheelPayout = wheelMultiplier * lineBet;

  // Mystery Jackpot Tiers (Mini 15x, Major 40x, Grand 100x line bet)
  let jackpot = { tier: null, multiplier: 0, payout: 0 };
  if (nextRandomInt(90) === 0) {
    jackpot = { tier: "GRAND", multiplier: 100, payout: 100 * lineBet };
  } else if (nextRandomInt(45) === 0) {
    jackpot = { tier: "MAJOR", multiplier: 40, payout: 40 * lineBet };
  } else if (nextRandomInt(18) === 0) {
    jackpot = { tier: "MINI", multiplier: 15, payout: 15 * lineBet };
  }

  // Hot Streak Combo Heat Multiplier (1x -> 2x -> 3x on active streak wins)
  const cleanStreak = Number.isInteger(streak) && streak > 0 ? streak : 0;
  const heatMultiplier = cleanStreak >= 4 ? 3 : cleanStreak >= 2 ? 2 : 1;
  const baseLineAndBonus = paylines.payout + patternBonus.payout + scatterPayout;
  const heatBonusPayout = baseLineAndBonus > 0 && heatMultiplier > 1
    ? baseLineAndBonus * (heatMultiplier - 1)
    : 0;

  // Award Free Bonus Spins on high wheels, multi-payline hits, or jackpot drops
  let freeSpinsAwarded = 0;
  if (jackpot.tier || wheelMultiplier >= 5 || paylines.wins.length >= 3) {
    freeSpinsAwarded = 2;
  } else if (feverRespin.triggered && paylines.wins.length >= 1) {
    freeSpinsAwarded = 1;
  }

  const totalPayout = baseLineAndBonus + heatBonusPayout + wheelPayout + jackpot.payout;
  const messages = [];

  if (jackpot.tier) {
    messages.push(`${jackpot.tier} JACKPOT! +${jackpot.payout} credits!`);
  }
  if (feverRespin.triggered) {
    messages.push(`Fever Lock Respin!`);
  }
  if (paylines.wins.length) {
    messages.push(
      `Payline${paylines.wins.length === 1 ? "" : "s"} ${paylines.wins.map((win) => win.line).join(", ")} paid ${paylines.payout} credits.`,
    );
  }
  if (patternBonus.matches.length) {
    messages.push(
      `${machine.bonusMultiplier > 1 ? "Relic 2× " : ""}Pattern bonus (${patternBonus.matches.join(", ")}): ${patternBonus.payout} credits.`,
    );
  }
  if (scatterPayout > 0) {
    messages.push(`Scatter chest (${scatterCount} symbols): +${scatterPayout} credits.`);
  }
  if (heatBonusPayout > 0) {
    messages.push(`${heatMultiplier}× Hot Streak Combo: +${heatBonusPayout} credits!`);
  }
  if (triggered) {
    messages.push(`Bonus Wheel ${wheelMultiplier}× line bet: +${wheelPayout} credits.`);
  }
  if (freeSpinsAwarded > 0) {
    messages.push(`+${freeSpinsAwarded} Free Bonus Spin${freeSpinsAwarded === 1 ? "" : "s"} unlocked!`);
  }

  const primaryReels = Array.from({ length: SLOT_COUNT }, (_, column) => (
    Array.from({ length: ROW_COUNT }, (_, row) => grid[row][column])
  ));

  return {
    payout: totalPayout,
    result: {
      machine: machine.id,
      theme: machine.theme,
      machineName: machine.name,
      reels: feverRespin.triggered && feverRespin.reels ? feverRespin.reels : primaryReels,
      initialReels: primaryReels,
      paylines: paylines.wins,
      linePayout: paylines.payout,
      bonusGrid,
      bonusLines: patternBonus.matches,
      bonusPayout: patternBonus.payout,
      scatterCount,
      scatterPayout,
      heatMultiplier,
      heatBonusPayout,
      feverRespin,
      jackpot,
      freeSpinsAwarded,
      fortuneWheel: { triggered, index, multiplier: wheelMultiplier, payout: wheelPayout },
      message: messages.join(" ") || "No lines matched. Spin again to spark a Hot Streak!",
    },
  };
}
