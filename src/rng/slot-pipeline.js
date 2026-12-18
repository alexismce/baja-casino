/**
 * Slot Pipeline — Data-Driven Reel Strips & Pluggable Mechanics
 *
 * Provides a canonical, server-authoritative slot resolution engine used by
 * every cabinet. Replaces flat per-symbol weights with actual reel strip
 * arrays (base game and free spins variants), enabling precise hit-rate,
 * volatility, and RTP modelling.
 *
 * Mechanics are resolved as a strategy pipeline:
 *   onBeforeEval(grid, state)   → expanding/sticky/frozen wilds, multipliers
 *   evaluateWins(grid, config)  → fixed paylines / 243 ways / cluster pays
 *   onAfterEval(wins, grid, state) → cascades, respins, bonus triggers
 */

import { randomInt } from "node:crypto";

const REEL_COLS = 5;
const BASE_ROWS = 3;
const FROZEN_WILD_SYMBOL = "wild";

/* ------------------------------------------------------------------ */
/*  Reel strip registry                                               */
/* ------------------------------------------------------------------ */

/**
 * A reel strip is an ordered array of symbols on a virtual reel.
 * stopIndex determines which symbol lands at the top (row 0) of the column;
 * subsequent rows wrap around circularly.
 */
function buildGridFromStrips(reelStrips, stopIndices, rows) {
  const cols = reelStrips.length;
  const grid = Array.from({ length: rows }, () => Array(cols).fill(null));
  for (let c = 0; c < cols; c += 1) {
    const strip = reelStrips[c];
    const stripLen = strip.length;
    const start = ((stopIndices[c] % stripLen) + stripLen) % stripLen;
    for (let r = 0; r < rows; r += 1) {
      grid[r][c] = strip[(start + r) % stripLen];
    }
  }
  return grid;
}

function randomStopIndex(stripLen, nextRandomInt = randomInt) {
  return nextRandomInt(stripLen);
}

/**
 * Canonical reel strips for Tenochtitlan: Sun Stone (5×3, 20 paylines).
 * Symbols ordered by descending weight within each strip for visual variety.
 * The same strip is used for all columns; stop indices are random per spin.
 */
export const TENOCHTITLAN_REEL_STRIPS = Object.freeze({
  base: Object.freeze([
    Object.freeze(["montezuma", "quetzal", "jaguar", "eagle", "tlaloc", "pyramid", "jade", "obsidian", "goblet", "tonatiuh", "scatter", "wild", "wild"]),
    Object.freeze(["quetzal", "jaguar", "eagle", "tlaloc", "pyramid", "jade", "obsidian", "goblet", "tonatiuh", "scatter", "wild", "montezuma", "wild"]),
    Object.freeze(["jaguar", "eagle", "tlaloc", "pyramid", "jade", "obsidian", "goblet", "tonatiuh", "scatter", "wild", "wild", "montezuma", "quetzal"]),
    Object.freeze(["eagle", "tlaloc", "pyramid", "jade", "obsidian", "goblet", "tonatiuh", "scatter", "wild", "wild", "montezuma", "quetzal", "jaguar"]),
    Object.freeze(["tlaloc", "pyramid", "jade", "obsidian", "goblet", "tonatiuh", "scatter", "wild", "wild", "montezuma", "quetzal", "jaguar", "eagle"]),
  ]),
  freeSpins: Object.freeze([
    Object.freeze(["montezuma", "quetzal", "jaguar", "eagle", "tlaloc", "pyramid", "jade", "obsidian", "goblet", "tonatiuh", "scatter", "wild", "wild", "wild"]),
    Object.freeze(["quetzal", "jaguar", "eagle", "tlaloc", "pyramid", "jade", "obsidian", "goblet", "tonatiuh", "scatter", "wild", "wild", "montezuma", "wild"]),
    Object.freeze(["jaguar", "eagle", "tlaloc", "pyramid", "jade", "obsidian", "goblet", "tonatiuh", "scatter", "wild", "wild", "wild", "montezuma", "quetzal"]),
    Object.freeze(["eagle", "tlaloc", "pyramid", "jade", "obsidian", "goblet", "tonatiuh", "scatter", "wild", "wild", "wild", "montezuma", "quetzal", "jaguar"]),
    Object.freeze(["tlaloc", "pyramid", "jade", "obsidian", "goblet", "tonatiuh", "scatter", "wild", "wild", "wild", "montezuma", "quetzal", "jaguar", "eagle"]),
  ]),
});

/* ------------------------------------------------------------------ */
/*  Frozen Wilds (1-spin sticky)                                      */
/* ------------------------------------------------------------------ */

/**
 * Applies previously frozen wilds to the grid (server-authoritative).
 * Frozen positions from the previous spin are forced to "wild" before
 * evaluation. Returns the grid with frozen wilds applied and the set of
 * frozen positions for the result payload.
 */
export function applyFrozenWilds(grid, prevFrozen) {
  const rows = grid.length;
  const cols = grid[0].length;
  const frozenPositions = [];
  for (let c = 0; c < cols; c += 1) {
    for (let r = 0; r < rows; r += 1) {
      if (prevFrozen && prevFrozen[c] && prevFrozen[c][r]) {
        grid[r][c] = FROZEN_WILD_SYMBOL;
        frozenPositions.push({ c, r });
      }
    }
  }
  return { grid, frozenPositions };
}

/**
 * Computes the next frozen wilds matrix: newly landed natural wilds freeze
 * for exactly one spin; previously frozen wilds thaw.
 * prevFrozen is column-major [c][r]; grid is row-major [r][c].
 */
export function computeNextFrozenWilds(grid, prevFrozen) {
  const rows = grid.length;
  const cols = grid[0].length;
  const nextFrozen = Array.from({ length: cols }, () =>
    Array.from({ length: rows }, () => false),
  );
  for (let c = 0; c < cols; c += 1) {
    for (let r = 0; r < rows; r += 1) {
      const wasFrozen = prevFrozen && prevFrozen[c] && prevFrozen[c][r];
      if (!wasFrozen && grid[r][c] === FROZEN_WILD_SYMBOL) {
        nextFrozen[c][r] = true;
      }
    }
  }
  return nextFrozen;
}

/* ------------------------------------------------------------------ */
/*  Payline evaluation                                                */
/* ------------------------------------------------------------------ */

/**
 * Fixed payline evaluator. Each payline is an array of row indices (one per
 * column). Evaluates left-to-right with wild substitution.
 *
 * Returns { wins: [{line, symbol, symbols, multiplier, payout, rows}], payout }
 */
export function evaluatePaylines({
  grid,
  lineBet,
  paylines,
  paytable,
  wildSymbol = FROZEN_WILD_SYMBOL,
  scatterSymbol = "scatter",
  defaultWildTarget = wildSymbol,
  lineMultiplier = 1,
}) {
  const wins = [];
  let payout = 0;
  const cols = grid[0].length;

  for (let lineIndex = 0; lineIndex < paylines.length; lineIndex += 1) {
    const line = paylines[lineIndex];
    let targetSymbol = null;

    // Find first non-wild, non-scatter symbol along the line
    for (let c = 0; c < cols; c += 1) {
      const cell = grid[line[c]][c];
      if (scatterSymbol && cell === scatterSymbol) {
        if (c < 3) break; // scatters don't start payline wins
        targetSymbol = null;
        break;
      }
      if (cell !== wildSymbol) {
        targetSymbol = cell;
        break;
      }
    }
    if (!targetSymbol) targetSymbol = defaultWildTarget;
    if (scatterSymbol && targetSymbol === scatterSymbol) continue;

    let matchingCount = 0;
    let hasWild = false;
    while (matchingCount < cols) {
      const cell = grid[line[matchingCount]][matchingCount];
      if (cell === targetSymbol || cell === wildSymbol) {
        if (cell === wildSymbol) hasWild = true;
        matchingCount += 1;
      } else {
        break;
      }
    }

    if (matchingCount < 3) continue;
    const tableEntry = paytable[targetSymbol];
    if (!tableEntry) continue;
    const baseMultiplier = tableEntry[matchingCount] ?? 0;
    if (baseMultiplier <= 0) continue;

    const effectiveWildBoost = hasWild ? 2 : 1;
    const multiplier = baseMultiplier * effectiveWildBoost * lineMultiplier;
    const linePayout = multiplier * lineBet;
    payout += linePayout;
    wins.push({
      line: lineIndex + 1,
      symbol: targetSymbol,
      symbols: matchingCount,
      multiplier,
      payout: linePayout,
      rows: [...line],
    });
  }

  return { wins, payout };
}

/* ------------------------------------------------------------------ */
/*  Pluggable mechanics pipeline                                      */
/* ------------------------------------------------------------------ */

/**
 * Resolves a single spin through the pluggable mechanics pipeline.
 *
 * @param {object} params
 * @param {Array<Array<string>>} params.grid - Row-major symbol grid
 * @param {object} params.state - Persisted per-machine slot state (frozen wilds, etc.)
 * @param {object} params.config - Game configuration (paylines, paytable, bet, multipliers)
 * @param {Function} [params.onBeforeEval] - Hook: (grid, state) => { grid, wildExpansion, ... }
 * @param {Function} [params.evaluateWins] - Hook: (grid, config) => { wins, payout, scatterCount, ... }
 * @param {Function} [params.onAfterEval] - Hook: (wins, grid, state) => { wins, bonusState, ... }
 * @returns {object} { grid, wins, payout, scatterCount, frozenWilds, bonusState, ... }
 */
export function resolveSpin({
  grid,
  state = {},
  config = {},
  onBeforeEval,
  evaluateWins: customEvaluate,
  onAfterEval,
} = {}) {
  const {
    lineBet = 1,
    paylines,
    paytable,
    wildSymbol = FROZEN_WILD_SYMBOL,
    scatterSymbol = "scatter",
    lineMultiplier = 1,
  } = config;

  // 1. onBeforeEval — modifiers run before win evaluation
  let workingGrid = grid.map((row) => [...row]);
  let preEvalResult = {};
  if (typeof onBeforeEval === "function") {
    preEvalResult = onBeforeEval(workingGrid, state, config) || {};
    if (preEvalResult.grid) workingGrid = preEvalResult.grid;
  }

  // 2. Apply frozen wilds from previous spin (server-authoritative)
  const prevFrozen = state.frozenWilds || null;
  const { grid: frozenGrid, frozenPositions } = applyFrozenWilds(
    workingGrid,
    prevFrozen,
  );

  // 3. evaluateWins — fixed paylines (default) or custom evaluator
  let evalResult;
  if (typeof customEvaluate === "function") {
    evalResult = customEvaluate(frozenGrid, {
      lineBet,
      paylines,
      paytable,
      wildSymbol,
      scatterSymbol,
      lineMultiplier,
    });
  } else {
    evalResult = evaluatePaylines({
      grid: frozenGrid,
      lineBet,
      paylines,
      paytable,
      wildSymbol,
      scatterSymbol,
      defaultWildTarget: wildSymbol,
      lineMultiplier,
    });
  }

  // Count scatters on the final grid
  let scatterCount = 0;
  const rows = frozenGrid.length;
  const cols = frozenGrid[0].length;
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      if (scatterSymbol && frozenGrid[r][c] === scatterSymbol) scatterCount += 1;
    }
  }

  // 4. onAfterEval — cascades, respins, bonus triggers
  let postEvalResult = {};
  if (typeof onAfterEval === "function") {
    postEvalResult = onAfterEval(evalResult.wins, frozenGrid, state, config) || {};
  }

  // 5. Compute next frozen wilds: natural wilds freeze for 1 spin
  const nextFrozenWilds = computeNextFrozenWilds(frozenGrid, prevFrozen);

  const totalPayout = evalResult.payout;
  const bonusState = postEvalResult.bonusState || null;

  return {
    grid: frozenGrid,
    wins: postEvalResult.wins ?? evalResult.wins,
    payout: totalPayout,
    scatterCount,
    frozenPositions,
    nextFrozenWilds,
    bonusState,
    preEval: preEvalResult,
    postEval: postEvalResult,
  };
}

/* ------------------------------------------------------------------ */
/*  Tenochtitlan-specific pipeline                                    */
/* ------------------------------------------------------------------ */

/**
 * Tenochtitlan paylines (20 lines, 5×3). Row indices per column (0..2).
 */
export const TENOCHTITLAN_PAYLINES_20 = Object.freeze([
  Object.freeze([1, 1, 1, 1, 1]),
  Object.freeze([0, 0, 0, 0, 0]),
  Object.freeze([2, 2, 2, 2, 2]),
  Object.freeze([0, 1, 2, 1, 0]),
  Object.freeze([2, 1, 0, 1, 2]),
  Object.freeze([0, 0, 1, 0, 0]),
  Object.freeze([2, 2, 1, 2, 2]),
  Object.freeze([1, 0, 0, 0, 1]),
  Object.freeze([1, 2, 2, 2, 1]),
  Object.freeze([0, 1, 1, 1, 0]),
  Object.freeze([2, 1, 1, 1, 2]),
  Object.freeze([1, 0, 1, 0, 1]),
  Object.freeze([1, 2, 1, 2, 1]),
  Object.freeze([0, 1, 0, 1, 0]),
  Object.freeze([2, 1, 2, 1, 2]),
  Object.freeze([0, 2, 0, 2, 0]),
  Object.freeze([2, 0, 2, 0, 2]),
  Object.freeze([0, 0, 2, 0, 0]),
  Object.freeze([2, 2, 0, 2, 2]),
  Object.freeze([1, 1, 0, 1, 1]),
]);

/**
 * Tenochtitlan paytable (credits per line bet).
 */
export const TENOCHTITLAN_PAYTABLE = Object.freeze({
  wild: Object.freeze({ 3: 40, 4: 120, 5: 350 }),
  scatter: Object.freeze({ 3: 15, 4: 60, 5: 200 }),
  montezuma: Object.freeze({ 3: 24, 4: 75, 5: 220 }),
  quetzal: Object.freeze({ 3: 20, 4: 60, 5: 180 }),
  jaguar: Object.freeze({ 3: 16, 4: 48, 5: 140 }),
  eagle: Object.freeze({ 3: 14, 4: 40, 5: 110 }),
  tlaloc: Object.freeze({ 3: 12, 4: 32, 5: 90 }),
  pyramid: Object.freeze({ 3: 10, 4: 26, 5: 70 }),
  jade: Object.freeze({ 3: 8, 4: 20, 5: 55 }),
  obsidian: Object.freeze({ 3: 6, 4: 16, 5: 45 }),
  goblet: Object.freeze({ 3: 5, 4: 14, 5: 38 }),
  tonatiuh: Object.freeze({ 3: 5, 4: 12, 5: 32 }),
});

/**
 * Resolve a Tenochtitlan spin through the pipeline with frozen wilds.
 *
 * @param {object} params
 * @param {Array<Array<string>>} params.grid - Row-major grid from reel strips
 * @param {object} params.state - Persisted machine state (frozenWilds, freeSpinsLeft)
 * @param {object} params.config - { lineBet, freeSpinMultiplier, ... }
 * @param {Function} [params.nextRandomInt] - CSPRNG source
 * @returns {object} Spin result with grid, wins, payout, frozen wilds, bonus state
 */
export function spinTenochtitlanPipeline({
  grid,
  state = {},
  config = {},
  nextRandomInt = randomInt,
} = {}) {
  const lineBet = config.lineBet ?? 1;
  const useFreeSpin = Boolean(config.useFreeSpin);
  const freeSpinMult = useFreeSpin ? (config.freeSpinMultiplier ?? 3) : 1;

  const result = resolveSpin({
    grid,
    state,
    config: {
      lineBet,
      paylines: TENOCHTITLAN_PAYLINES_20,
      paytable: TENOCHTITLAN_PAYTABLE,
      wildSymbol: "wild",
      scatterSymbol: "scatter",
      lineMultiplier: freeSpinMult,
    },
    onBeforeEval: (workingGrid, machineState) => {
      // Tenochtitlan-specific: no pre-eval modifiers beyond frozen wilds
      // (applied in resolveSpin). Return identity.
      return { grid: workingGrid };
    },
    onAfterEval: (wins, workingGrid, machineState) => {
      const scatterCount = workingGrid.flat().filter(
        (s) => s === "scatter",
      ).length;
      let freeSpinsAwarded = 0;
      let scatterPayout = 0;
      if (scatterCount >= (config.freeSpinsTrigger ?? 3)) {
        freeSpinsAwarded = config.freeSpinsAward ?? 8;
        const baseScatter =
          TENOCHTITLAN_PAYTABLE.scatter[Math.min(scatterCount, 5)] ?? 0;
        scatterPayout = baseScatter * lineBet * freeSpinMult;
      }
      return {
        wins,
        bonusState: {
          freeSpinsAwarded,
          scatterCount,
          scatterPayout,
          trigger: freeSpinsAwarded > 0 ? "freespins" : null,
        },
      };
    },
  });

  const baseWin = result.payout;
  const bonus = result.bonusState || {};
  const totalPayout = baseWin + (bonus.scatterPayout ?? 0);

  return {
    grid: result.grid,
    wins: result.wins,
    payout: totalPayout,
    linePayout: baseWin,
    scatterCount: result.scatterCount,
    scatterPayout: bonus.scatterPayout ?? 0,
    freeSpinMultiplier: freeSpinMult,
    frozenWilds: result.nextFrozenWilds,
    frozenPositions: result.frozenPositions,
    freeSpinsAwarded: bonus.freeSpinsAwarded ?? 0,
    bonusTrigger: bonus.trigger ?? null,
  };
}

/* ------------------------------------------------------------------ */
/*  Deterministic reel stop sampler                                   */
/* ------------------------------------------------------------------ */

/**
 * Spins a set of reel strips deterministically using a CSPRNG source.
 * Returns { grid, stopIndices } where grid is row-major.
 */
export function spinReelStrips({
  reelStrips,
  rows = BASE_ROWS,
  nextRandomInt = randomInt,
} = {}) {
  const stopIndices = reelStrips.map((strip) =>
    randomStopIndex(strip.length, nextRandomInt),
  );
  const grid = buildGridFromStrips(reelStrips, stopIndices, rows);
  return { grid, stopIndices };
}
