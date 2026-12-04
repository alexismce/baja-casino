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

const PAYLINES = Object.freeze([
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

export function resolveSlotThemeConfig(theme) {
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
    theoreticalRtp,
    fortuneTheoreticalRtp: theoreticalRtp
      + FORTUNE_WHEEL_MULTIPLIERS.reduce((sum, multiplier) => sum + multiplier, 0)
        / FORTUNE_WHEEL_MULTIPLIERS.length / FORTUNE_TRIGGER_OUTCOMES / PAYLINES.length,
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

function evaluatePaylines(grid, lineBet, paytable = PAYTABLE) {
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

    const multiplier = symbolPayouts[matchingCount];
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

function evaluatePatternBonus(grid, lineBet, allowWild = false) {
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

  return { matches, payout: matches.length * lineBet };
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
  const paylines = evaluatePaylines(grid, lineBet, resolved.paytable);
  const patternBonus = evaluatePatternBonus(bonusGrid, lineBet, Boolean(resolved.paytable.WILD));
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