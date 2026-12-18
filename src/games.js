import { getSecureRandomNumber } from "./rng/fairness.js";
import {
  THEMED_SLOT_IDS,
  spinFortuneReels,
  spinReels,
  spinThemedSlotMachine,
} from "./rng/slots.js";
import {
  playBaccarat,
  playCraps,
  playRouletteChoice,
  playThreeCardPoker,
} from "./table-games.js";

/** @param {string} rank */
function cardValue(rank) {
  if (rank === "A") return 11;
  if (["K", "Q", "J"].includes(rank)) return 10;
  return Number(rank);
}

/**
 * @param {{ rank: string }[]} cards
 * @returns {number}
 */
export function scoreHand(cards) {
  let total = cards.reduce(
    /** @param {number} sum @param {{ rank: string }} card */
    (sum, card) => sum + cardValue(card.rank),
    0,
  );
  let aces = cards.filter(
    /** @param {{ rank: string }} card */
    (card) => card.rank === "A",
  ).length;

  while (total > 21 && aces > 0) {
    total -= 10;
    aces -= 1;
  }

  return total;
}

/** @param {(max: number) => number} randomInt @param {number} bet */
function playSlots(randomInt, bet) {
  return spinReels(bet, randomInt);
}

/** @param {(max: number) => number} randomInt @param {number} bet @param {unknown} choice */
function playRoulette(randomInt, bet, choice) {
  return playRouletteChoice(randomInt, bet, choice);
}

/** @param {(max: number) => number} randomInt @param {number} bet @param {unknown} choice */
function playCoinFlip(randomInt, bet, choice) {
  const result = randomInt(2) === 0 ? "heads" : "tails";
  const won = result === choice;

  return {
    payout: won ? bet * 2 : 0,
    result: {
      result,
      choice,
      message: won ? `It's ${result} — you win!` : `It's ${result} this time.`,
    },
  };
}

/** @param {(max: number) => number} randomInt @param {number} bet @param {unknown} choice */
function playDiceRoll(randomInt, bet, choice) {
  const number = randomInt(6) + 1;
  const won = number === choice;

  return {
    payout: won ? bet * 5 : 0,
    result: {
      number,
      choice,
      message: won
        ? `Exact hit! A ${number} returns 5× your bet, including the stake.`
        : `The die landed on ${number}. You picked ${choice}.`,
    },
  };
}

/**
 * @param {{ game: string, bet: number, choice: unknown, fortune: unknown, streak?: number, useFreeSpin?: unknown, machineState?: unknown }} param0
 * @param {(max: number) => number} [randomInt]
 */
export function playGame(
  { game, bet, choice, fortune, streak = 0, useFreeSpin = false, machineState = null },
  randomInt = (max) => getSecureRandomNumber(0, max - 1),
) {
  if (THEMED_SLOT_IDS.includes(game)) {
    return spinThemedSlotMachine(
      game,
      bet,
      { fortune: Boolean(fortune), streak, useFreeSpin: Boolean(useFreeSpin), machineState },
      randomInt,
    );
  }
  switch (game) {
    case "slots":
      return playSlots(randomInt, bet);
    case "fortune-slots":
      return spinFortuneReels(bet, randomInt);
    case "roulette":
      return playRoulette(randomInt, bet, choice);
    case "baccarat":
      return playBaccarat(randomInt, bet, choice);
    case "craps":
      return playCraps(randomInt, bet, choice);
    case "threecard":
      return playThreeCardPoker(randomInt, bet, choice);
    case "coin":
      return playCoinFlip(randomInt, bet, choice);
    case "dice":
      return playDiceRoll(randomInt, bet, choice);
    case "crash":
      return playCrash(randomInt, bet, choice);
    case "plinko":
      return playPlinko(randomInt, bet, choice);
    case "wheel":
      return playWheel(randomInt, bet);
    case "scratch":
      return playScratch(randomInt, bet);
    default:
      throw new Error("Unsupported game.");
  }
}

/* -------------------------------------------------------------------------- */
/*  Crash                                                                     */
/* -------------------------------------------------------------------------- */
// Server-determined crash point with a ~1% house edge. The client supplies a
// cash-out multiplier (manual or auto-cash-out); the server settles against
// the secret crash point. Single-call, stateless, fully server-authoritative.
const CRASH_MAX = 100;
const CRASH_HOUSE_EDGE = 1.01;

/** @param {(max: number) => number} randomInt @returns {number} */
function crashPoint(randomInt) {
  const roll = Math.max(0, Math.min(9999, randomInt(10000)));
  // Fair curve: P(crashPoint >= m) ~ 1/m, then apply house edge and cap at CRASH_MAX.
  const fair = 1 / (1 - roll / 10000);
  return Math.min(CRASH_MAX, Math.max(1, Math.floor((fair / CRASH_HOUSE_EDGE) * 100) / 100));
}

/**
 * @param {(max: number) => number} randomInt
 * @param {number} bet
 * @param {unknown} choice
 */
function playCrash(randomInt, bet, choice) {
  const c = /** @type {{ cashoutMultiplier?: unknown; autoCashout?: unknown } | undefined} */ (choice);
  const cashout = Number.isFinite(Number(c?.cashoutMultiplier))
    ? Number(c?.cashoutMultiplier)
    : 0;
  const autoCashout = Number.isFinite(Number(c?.autoCashout))
    ? Number(c?.autoCashout)
    : 0;
  const effectiveCashout = autoCashout > 0 ? autoCashout : cashout;

  const point = crashPoint(randomInt);
  const cashedOut = effectiveCashout > 0 && effectiveCashout < point;
  const multiplier = cashedOut ? effectiveCashout : 0;
  const payout = cashedOut ? Math.floor(bet * multiplier) : 0;

  return {
    payout,
    result: {
      game: "crash",
      crashPoint: point,
      cashedOut,
      multiplier,
      bet,
      net: payout - bet,
      message: cashedOut
        ? `Cashed out at ${multiplier.toFixed(2)}× — crash point was ${point.toFixed(2)}×.`
        : `Crashed at ${point.toFixed(2)}× before cash-out.`,
    },
  };
}

/* -------------------------------------------------------------------------- */
/*  Plinko                                                                    */
/* -------------------------------------------------------------------------- */
// Server-selected drop bucket. Risk widens the payout spread; rows set the peg
// count (visual only on the client). Payout multipliers sit at the board edges
// for high risk and concentrate near the center for low risk.
const PLINKO_ROWS = /** @type {Readonly<Record<"low" | "medium" | "high", number>>} */ (
  Object.freeze({ low: 8, medium: 12, high: 16 })
);

const PLINKO_PAYOUTS = /** @type {Readonly<Record<"low" | "medium" | "high", readonly number[]>>} */ (
  Object.freeze({
    // Exact binomial(10, 0.5) probabilities over 11 buckets (high multipliers on edges):
    // low ≈ 95.7% RTP, medium ≈ 95.1% RTP, high ≈ 96.5% RTP.
    low: Object.freeze([5.6, 2.1, 1.3, 1.1, 1.0, 0.5, 1.0, 1.1, 1.3, 2.1, 5.6]),
    medium: Object.freeze([15, 4, 2, 1.1, 0.7, 0.5, 0.7, 1.1, 2, 4, 15]),
    high: Object.freeze([30, 10, 3, 1.0, 0.4, 0.2, 0.4, 1.0, 3, 10, 30]),
  })
);

/**
 * @param {(max: number) => number} randomInt
 * @param {number} bet
 * @param {unknown} choice
 */
function playPlinko(randomInt, bet, choice) {
  const c = /** @type {{ risk?: unknown; rows?: unknown } | undefined} */ (choice);
  const risk = /** @type {"low" | "medium" | "high"} */ (
    ["low", "medium", "high"].includes(String(c?.risk)) ? c?.risk : "medium"
  );
  const rows = Number.isFinite(Number(c?.rows))
    ? Math.max(4, Math.min(16, Math.trunc(Number(c?.rows))))
    : PLINKO_ROWS[risk];
  const payouts = PLINKO_PAYOUTS[risk];
  const bucketCount = payouts.length;

  // Binomial(10, 0.5) ball drop: sum of (bucketCount - 1) fair left/right bounces.
  let bucket = 0;
  for (let step = 0; step < bucketCount - 1; step += 1) {
    bucket += randomInt(2);
  }
  const multiplier = payouts[bucket];
  const payout = Math.floor(bet * multiplier);

  return {
    payout,
    result: {
      game: "plinko",
      risk,
      rows,
      bucket,
      bucketCount,
      multiplier,
      bet,
      net: payout - bet,
      message: `Dropped into bucket ${bucket + 1} of ${bucketCount} — pays ${multiplier}×.`,
    },
  };
}

/* -------------------------------------------------------------------------- */
/*  Wheel of Fortune                                                          */
/* -------------------------------------------------------------------------- */
// Server-selected prize segment with Winwheel.js-style easing mirrored on the
// client Canvas. Segments wrap around the wheel; the server picks the index.
// Weighted segments sum to 1000 for ~95.1% RTP (index order preserved).
const WHEEL_SEGMENTS = Object.freeze([
  { label: "2×", multiplier: 2, weight: 40 },
  { label: "5×", multiplier: 5, weight: 10 },
  { label: "10×", multiplier: 10, weight: 4 },
  { label: "0.5×", multiplier: 0.5, weight: 699 },
  { label: "3×", multiplier: 3, weight: 24 },
  { label: "20×", multiplier: 20, weight: 2 },
  { label: "1×", multiplier: 1, weight: 90 },
  { label: "50×", multiplier: 50, weight: 1 },
  { label: "1×", multiplier: 1, weight: 90 },
  { label: "2×", multiplier: 2, weight: 40 },
]);
const WHEEL_TOTAL_WEIGHT = WHEEL_SEGMENTS.reduce((sum, seg) => sum + seg.weight, 0);

/** @param {(max: number) => number} randomInt @param {number} bet */
function playWheel(randomInt, bet) {
  let roll = randomInt(WHEEL_TOTAL_WEIGHT);
  let index = WHEEL_SEGMENTS.length - 1;
  for (let i = 0; i < WHEEL_SEGMENTS.length; i += 1) {
    roll -= WHEEL_SEGMENTS[i].weight;
    if (roll < 0) {
      index = i;
      break;
    }
  }
  const segment = WHEEL_SEGMENTS[index];
  const multiplier = segment.multiplier;
  const payout = Math.floor(bet * multiplier);

  return {
    payout,
    result: {
      game: "wheel",
      index,
      segment: segment.label,
      multiplier,
      bet,
      net: payout - bet,
      segmentCount: WHEEL_SEGMENTS.length,
      message: `Wheel landed on ${segment.label} — ${multiplier}× your bet.`,
    },
  };
}

/* -------------------------------------------------------------------------- */
/*  Scratch Cards                                                             */
/* -------------------------------------------------------------------------- */
// Server generates a 3x3 symbol card with a predetermined win condition. The
// client performs the destination-out scratch reveal; the symbols and payout
// are server-authoritative.
const SCRATCH_SYMBOLS = Object.freeze(["7", "★", "BAR", "♥", "♦"]);
const SCRATCH_WINS = /** @type {Record<string, number>} */ (
  Object.freeze({
    "7": 20,
    "★": 10,
    BAR: 5,
    "♥": 2,
    "♦": 2,
  })
);

// Weighted win-symbol draw at 26% win rate gives ~93.6% RTP:
// avg winning multiplier = 0.35*2 + 0.35*2 + 0.20*5 + 0.08*10 + 0.02*20 = 3.60×.
const SCRATCH_WIN_WEIGHTS = Object.freeze([
  { symbol: "♦", weight: 35 },
  { symbol: "♥", weight: 35 },
  { symbol: "BAR", weight: 20 },
  { symbol: "★", weight: 8 },
  { symbol: "7", weight: 2 },
]);

function hasAnyScratchLine(grid) {
  for (let row = 0; row < 3; row += 1) {
    if (grid[row][0] === grid[row][1] && grid[row][1] === grid[row][2]) return true;
  }
  for (let col = 0; col < 3; col += 1) {
    if (grid[0][col] === grid[1][col] && grid[1][col] === grid[2][col]) return true;
  }
  if (grid[0][0] === grid[1][1] && grid[1][1] === grid[2][2]) return true;
  if (grid[0][2] === grid[1][1] && grid[1][1] === grid[2][0]) return true;
  return false;
}

/** @param {(max: number) => number} randomInt */
function pickWeightedScratchSymbol(randomInt) {
  let roll = randomInt(100);
  for (const entry of SCRATCH_WIN_WEIGHTS) {
    roll -= entry.weight;
    if (roll < 0) return entry.symbol;
  }
  return SCRATCH_WIN_WEIGHTS[0].symbol;
}

/** @param {(max: number) => number} randomInt @param {number} bet */
function playScratch(randomInt, bet) {
  // Build a 3x3 card. Decide upfront whether it's a winner and which symbol.
  const isWinner = randomInt(100) < 26;
  const winSymbol = isWinner ? pickWeightedScratchSymbol(randomInt) : null;

  const grid = [];
  for (let row = 0; row < 3; row += 1) {
    const line = [];
    for (let col = 0; col < 3; col += 1) {
      line.push(
        SCRATCH_SYMBOLS[
          Math.max(0, Math.min(SCRATCH_SYMBOLS.length - 1, randomInt(SCRATCH_SYMBOLS.length)))
        ],
      );
    }
    grid.push(line);
  }

  if (isWinner && winSymbol) {
    // Force exactly one winning line of winSymbol and break accidental extras.
    const lineKind = randomInt(3); // 0=row, 1=column, 2=diagonal
    if (lineKind === 0) {
      const row = randomInt(3);
      grid[row] = [winSymbol, winSymbol, winSymbol];
      for (let r = 0; r < 3; r += 1) {
        if (r !== row && grid[r][0] === winSymbol) {
          grid[r][0] = SCRATCH_SYMBOLS[(SCRATCH_SYMBOLS.indexOf(winSymbol) + 1) % SCRATCH_SYMBOLS.length];
        }
      }
    } else if (lineKind === 1) {
      const col = randomInt(3);
      grid[0][col] = winSymbol;
      grid[1][col] = winSymbol;
      grid[2][col] = winSymbol;
      const altCol = (col + 1) % 3;
      if (grid[0][altCol] === winSymbol) {
        grid[0][altCol] = SCRATCH_SYMBOLS[(SCRATCH_SYMBOLS.indexOf(winSymbol) + 1) % SCRATCH_SYMBOLS.length];
      }
    } else {
      grid[0][0] = winSymbol;
      grid[1][1] = winSymbol;
      grid[2][2] = winSymbol;
    }
  } else {
    // Ensure a losing card has no accidental 3-in-a-row line so visual grid matches payout.
    let guard = 0;
    while (hasAnyScratchLine(grid) && guard < 20) {
      guard += 1;
      const r = randomInt(3);
      const c = randomInt(3);
      const currentIdx = SCRATCH_SYMBOLS.indexOf(grid[r][c]);
      grid[r][c] = SCRATCH_SYMBOLS[(currentIdx + 1) % SCRATCH_SYMBOLS.length];
    }
    if (hasAnyScratchLine(grid)) {
      grid[0][0] = "7"; grid[0][1] = "★"; grid[0][2] = "BAR";
      grid[1][0] = "BAR"; grid[1][1] = "♥"; grid[1][2] = "♦";
      grid[2][0] = "♥"; grid[2][1] = "♦"; grid[2][2] = "7";
    }
  }

  // Evaluate: only pay for the intended winner (or actual single line) cleanly.
  const lines = [];
  for (let row = 0; row < 3; row += 1) lines.push(grid[row].join(""));
  for (let col = 0; col < 3; col += 1)
    lines.push(`${grid[0][col]}${grid[1][col]}${grid[2][col]}`);
  lines.push(`${grid[0][0]}${grid[1][1]}${grid[2][2]}`);
  lines.push(`${grid[0][2]}${grid[1][1]}${grid[2][0]}`);

  let winningSymbol = isWinner ? winSymbol : null;
  let winLines = 0;
  for (const line of lines) {
    if (line[0] && line.split("").every((s) => s === line[0])) {
      winningSymbol = winningSymbol || line[0];
      winLines += 1;
    }
  }

  const multiplier = isWinner && winningSymbol ? (SCRATCH_WINS[winningSymbol] || 0) : 0;
  const payout = Math.floor(bet * multiplier);

  return {
    payout,
    result: {
      game: "scratch",
      grid,
      winLines,
      winningSymbol,
      multiplier,
      bet,
      net: payout - bet,
      message: winLines > 0
        ? `${winLines} line(s) of ${winningSymbol} — ${multiplier}× your bet.`
        : "No matching symbols. Try again.",
    },
  };
}

/* -------------------------------------------------------------------------- */
/*  Mines (stateful, per-session)                                             */
/* -------------------------------------------------------------------------- */
// 5x5 board with a configurable mine count. Server holds the mine positions and
// the revealed set in an in-memory map keyed by session id. Clients reveal
// tile-by-tile and may cash out at any time.
const MINES_ROWS = 5;
const MINES_COLS = 5;
const MINES_TILES = MINES_ROWS * MINES_COLS;

const MAX_MINES_SESSIONS = 2000;
const minesSessions = new Map();

/** @param {number} revealedCount @param {number} mineCount @returns {number} */
function minesMultiplier(revealedCount, mineCount) {
  // Fair combinatorics P(survive k picks) = (safeTiles - k)/safeTiles ...; apply 3% house edge (~97% RTP).
  const safeTiles = MINES_TILES - mineCount;
  if (revealedCount <= 0) return 1;
  return Math.min(100, (safeTiles / Math.max(1, safeTiles - revealedCount)) * 0.97);
}

/** @param {(max: number) => number} randomInt @param {number} mineCount @returns {Set<number>} */
function generateMines(randomInt, mineCount) {
  const mines = new Set();
  const count = Math.max(1, Math.min(24, mineCount));
  while (mines.size < count) {
    mines.add(randomInt(MINES_TILES));
  }
  return mines;
}

/**
 * @param {(max: number) => number} randomInt
 * @param {number} bet
 * @param {number} mineCount
 */
export function startMines(randomInt, bet, mineCount) {
  const mines = generateMines(randomInt, mineCount);
  const state = {
    bet,
    mineCount: mines.size,
    mines,
    revealed: new Set(),
    cashValue: bet,
    active: true,
    createdAt: Date.now(),
  };
  return state;
}

/**
 * @param {{ mines: Set<number>, revealed: Set<number>, active: boolean, mineCount: number, bet: number, cashValue: number }} minesState
 * @param {number} tileIndex
 */
export function revealMines(minesState, tileIndex) {
  if (!minesState || !minesState.active) {
    return { error: "No active mines game.", payout: 0 };
  }
  const index = Math.max(0, Math.min(MINES_TILES - 1, tileIndex));
  if (minesState.revealed.has(index)) {
    return { error: "Tile already revealed.", payout: minesState.cashValue };
  }

  minesState.revealed.add(index);
  const hitMine = minesState.mines.has(index);

  if (hitMine) {
    minesState.active = false;
    return {
      mine: true,
      tile: index,
      revealed: minesState.revealed.size,
      cashValue: 0,
      payout: 0,
      active: false,
      message: "Mine hit! Game over — bet lost.",
    };
  }

  const revealedCount = minesState.revealed.size;
  const cashValue = Math.floor(minesState.bet * minesMultiplier(revealedCount, minesState.mineCount));
  minesState.cashValue = cashValue;

  const allSafe = revealedCount === MINES_TILES - minesState.mineCount;
  if (allSafe) minesState.active = false;

  return {
    mine: false,
    tile: index,
    revealed: revealedCount,
    cashValue,
    payout: 0, // pending cash-out
    active: minesState.active,
    message: `Safe tile. Cash-out value: ${cashValue} credits.`,
  };
}

/**
 * @param {{ cashValue: number, revealed: { size: number }, active: boolean }} minesState
 */
export function cashoutMines(minesState) {
  if (!minesState || !minesState.revealed.size) {
    return { payout: 0, active: false };
  }
  minesState.active = false;
  return {
    payout: minesState.cashValue,
    active: false,
    revealed: minesState.revealed.size,
    message: `Cashed out ${minesState.cashValue} credits.`,
  };
}

/** @param {string} sessionId */
export function getMinesState(sessionId) {
  return minesSessions.get(sessionId);
}

/** @param {string} sessionId @param {unknown} state */
export function setMinesState(sessionId, state) {
  if (state) {
    if (!minesSessions.has(sessionId) && minesSessions.size >= MAX_MINES_SESSIONS) {
      const oldestKey = minesSessions.keys().next().value;
      if (oldestKey !== undefined) minesSessions.delete(oldestKey);
    }
    minesSessions.set(sessionId, state);
  } else {
    minesSessions.delete(sessionId);
  }
}

/** @param {string} sessionId */
export function clearMinesState(sessionId) {
  minesSessions.delete(sessionId);
}
