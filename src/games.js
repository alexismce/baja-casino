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

function cardValue(rank) {
  if (rank === "A") return 11;
  if (["K", "Q", "J"].includes(rank)) return 10;
  return Number(rank);
}

export function scoreHand(cards) {
  let total = cards.reduce((sum, card) => sum + cardValue(card.rank), 0);
  let aces = cards.filter((card) => card.rank === "A").length;

  while (total > 21 && aces > 0) {
    total -= 10;
    aces -= 1;
  }

  return total;
}

function playSlots(randomInt, bet, theme) {
  return spinReels(bet, randomInt, theme);
}

function playRoulette(randomInt, bet, choice) {
  return playRouletteChoice(randomInt, bet, choice);
}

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

const PLINKO_PAYOUTS = Object.freeze({
  low: Object.freeze([5, 2, 1.5, 1.2, 1, 0.5, 0.2, 0.5, 1, 1.2, 1.5, 2, 5]),
  medium: Object.freeze([10, 4, 2, 1.5, 1, 0.5, 0.2, 0.5, 1, 1.5, 2, 4, 10]),
  high: Object.freeze([50, 10, 5, 2, 1, 0.2, 0.1, 0.2, 1, 2, 5, 10, 50]),
});

function playPlinko(randomInt, bet, choice) {
  const risk = typeof choice === "string" ? choice : choice?.risk;
  if (!PLINKO_PAYOUTS[risk]) {
    throw new RangeError("Choose low, medium, or high risk.");
  }
  if (!Number.isSafeInteger(bet) || bet < 1 || bet > 100) {
    throw new RangeError("Bet must be a whole number from 1 to 100 credits.");
  }

  const path = Array.from({ length: 12 }, () =>
    randomInt(2) === 0 ? "left" : "right",
  );
  const finalBin = path.reduce(
    (position, direction) => position + (direction === "right" ? 1 : 0),
    0,
  );
  const multiplier = PLINKO_PAYOUTS[risk][finalBin];
  const payout = Math.round(bet * multiplier * 100) / 100;

  return {
    payout,
    result: {
      path,
      finalBin,
      risk,
      multiplier,
      payout,
      net: Math.round((payout - bet) * 100) / 100,
      message: `The ball landed in bin ${finalBin + 1} and paid ${multiplier}×.`,
    },
  };
}

function playCrash(randomInt, bet, choice) {
  const targetBps = typeof choice === "number" ? choice : choice?.targetBps;
  if (!Number.isSafeInteger(targetBps) || targetBps < 100 || targetBps > 1000) {
    throw new RangeError("Crash target must be from 100 to 1000 basis points.");
  }
  if (!Number.isSafeInteger(bet) || bet < 1 || bet > 100) {
    throw new RangeError("Bet must be a whole number from 1 to 100 credits.");
  }

  const crashPointBps = randomInt(991) + 100;
  const won = targetBps <= crashPointBps;
  const payout = won ? Math.round(bet * targetBps) / 100 : 0;

  return {
    payout,
    result: {
      targetBps,
      crashPointBps,
      won,
      payout,
      net: Math.round((payout - bet) * 100) / 100,
      message: won
        ? `Cashed out at ${(targetBps / 100).toFixed(2)}× before the ${(crashPointBps / 100).toFixed(2)}× crash!`
        : `Crashed at ${(crashPointBps / 100).toFixed(2)}× before your ${(targetBps / 100).toFixed(2)}× target.`,
    },
  };
}

export function playGame({ game, bet, choice, fortune, streak = 0, theme }, randomInt = (max) => getSecureRandomNumber(0, max - 1)) {
  const resolvedTheme = theme ?? (typeof choice === "object" ? choice?.theme : undefined);
  if (THEMED_SLOT_IDS.includes(game)) {
    return spinThemedSlotMachine(game, bet, { fortune: Boolean(fortune), streak }, randomInt);
  }
  switch (game) {
    case "slots":
      return playSlots(randomInt, bet, resolvedTheme);
    case "fortune-slots":
      return spinFortuneReels(bet, randomInt, resolvedTheme);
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
    case "plinko":
      return playPlinko(randomInt, bet, choice);
    case "crash":
      return playCrash(randomInt, bet, choice);
    default:
      throw new Error("Unsupported game.");
  }
}
