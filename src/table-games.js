const SUITS = Object.freeze(["spades", "hearts", "diamonds", "clubs"]);
const RANKS = Object.freeze(["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"]);

export const BACCARAT_CHOICES = Object.freeze(["player", "banker", "tie"]);
export const CRAPS_CHOICES = Object.freeze(["pass", "field", "any7", "yo11", "snakeeyes"]);
export const THREECARD_CHOICES = Object.freeze(["ante", "pairplus"]);
export const ROULETTE_OUTSIDE_CHOICES = Object.freeze([
  "red",
  "black",
  "even",
  "odd",
  "low",
  "high",
  "dozen1",
  "dozen2",
  "dozen3",
]);

const ROULETTE_RED_NUMBERS = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);

function createShuffledDeck(randomInt) {
  const deck = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({ rank, suit });
    }
  }
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = randomInt(i + 1);
    const swap = deck[i];
    deck[i] = deck[j];
    deck[j] = swap;
  }
  return deck;
}

function baccaratCardPoints(card) {
  if (card.rank === "A") return 1;
  if (["10", "J", "Q", "K"].includes(card.rank)) return 0;
  return Number(card.rank);
}

function baccaratTotal(cards) {
  return cards.reduce((sum, card) => sum + baccaratCardPoints(card), 0) % 10;
}

function bankerDrawsThirdCard(bankerTotal, playerThirdCard) {
  if (!playerThirdCard) {
    return bankerTotal <= 5;
  }
  const p3 = baccaratCardPoints(playerThirdCard);
  if (bankerTotal <= 2) return true;
  if (bankerTotal === 3) return p3 !== 8;
  if (bankerTotal === 4) return p3 >= 2 && p3 <= 7;
  if (bankerTotal === 5) return p3 >= 4 && p3 <= 7;
  if (bankerTotal === 6) return p3 === 6 || p3 === 7;
  return false;
}

export function playBaccarat(randomInt, bet, choice) {
  const normalizedChoice = String(choice || "").toLowerCase();
  if (!BACCARAT_CHOICES.includes(normalizedChoice)) {
    throw new Error("Choose player, banker, or tie for Baccarat.");
  }

  const deck = createShuffledDeck(randomInt);
  const playerCards = [deck[0], deck[2]];
  const bankerCards = [deck[1], deck[3]];
  let deckIndex = 4;

  let playerTotal = baccaratTotal(playerCards);
  let bankerTotal = baccaratTotal(bankerCards);
  const natural = playerTotal >= 8 || bankerTotal >= 8;

  if (!natural) {
    let playerThirdCard = null;
    if (playerTotal <= 5) {
      playerThirdCard = deck[deckIndex++];
      playerCards.push(playerThirdCard);
      playerTotal = baccaratTotal(playerCards);
    }
    if (bankerDrawsThirdCard(bankerTotal, playerThirdCard)) {
      bankerCards.push(deck[deckIndex++]);
      bankerTotal = baccaratTotal(bankerCards);
    }
  }

  const winner =
    playerTotal > bankerTotal ? "player" : bankerTotal > playerTotal ? "banker" : "tie";

  let payout = 0;
  if (normalizedChoice === winner) {
    if (winner === "player") payout = bet * 2;
    else if (winner === "banker") payout = Math.round(bet * 1.95);
    else payout = bet * 9;
  } else if (winner === "tie") {
    // Classic Punto Banco rules push Player and Banker bets on a Tie.
    payout = bet;
  }

  const winnerLabel = winner === "player" ? "Player" : winner === "banker" ? "Banker" : "Tie";
  const outcomeMessage =
    winner === normalizedChoice
      ? `${natural ? "Natural! " : ""}${winnerLabel} wins (${playerTotal} vs ${bankerTotal}).`
      : winner === "tie"
        ? `Tie (${playerTotal}–${bankerTotal}) — your ${normalizedChoice} stake pushes.`
        : `${winnerLabel} takes it (${playerTotal} vs ${bankerTotal}).`;

  return {
    payout,
    result: {
      game: "baccarat",
      choice: normalizedChoice,
      winner,
      natural,
      playerCards,
      bankerCards,
      playerTotal,
      bankerTotal,
      outcome: winner === normalizedChoice ? "win" : winner === "tie" ? "push" : "lose",
      message: outcomeMessage,
    },
  };
}

function rollTwoDice(randomInt) {
  const die1 = randomInt(6) + 1;
  const die2 = randomInt(6) + 1;
  return { die1, die2, sum: die1 + die2 };
}

export function playCraps(randomInt, bet, choice) {
  const normalizedChoice = String(choice || "").toLowerCase();
  if (!CRAPS_CHOICES.includes(normalizedChoice)) {
    throw new Error("Choose a valid Craps bet (pass, field, any7, yo11, or snakeeyes).");
  }

  const comeOut = rollTwoDice(randomInt);
  const rolls = [comeOut];
  let point = null;
  let payout = 0;
  let status = "lose";
  let message = "";

  if (normalizedChoice === "pass") {
    if (comeOut.sum === 7 || comeOut.sum === 11) {
      payout = bet * 2;
      status = "win";
      message = `Come-out natural ${comeOut.sum}! Pass Line pays 1:1.`;
    } else if (comeOut.sum === 2 || comeOut.sum === 3 || comeOut.sum === 12) {
      payout = 0;
      status = "lose";
      message = `Craps ${comeOut.sum} on the come-out roll.`;
    } else {
      point = comeOut.sum;
      for (let step = 0; step < 64; step += 1) {
        const nextRoll = rollTwoDice(randomInt);
        rolls.push(nextRoll);
        if (nextRoll.sum === point) {
          payout = bet * 2;
          status = "win";
          message = `Point ${point} hit after ${rolls.length} rolls! Pass Line pays 1:1.`;
          break;
        }
        if (nextRoll.sum === 7) {
          payout = 0;
          status = "lose";
          message = `Point was ${point} — 7 out on roll ${rolls.length}.`;
          break;
        }
      }
      if (status === "lose" && rolls.length >= 65 && rolls[rolls.length - 1].sum !== 7) {
        payout = bet;
        status = "push";
        message = `Point ${point} session limit reached — Pass Line pushes.`;
      }
    }
  } else if (normalizedChoice === "field") {
    const s = comeOut.sum;
    if (s === 2) {
      payout = bet * 3;
      status = "win";
      message = "Field double! Snake Eyes 2 pays 2:1.";
    } else if (s === 12) {
      payout = bet * 4;
      status = "win";
      message = "Field triple! Boxcars 12 pays 3:1.";
    } else if ([3, 4, 9, 10, 11].includes(s)) {
      payout = bet * 2;
      status = "win";
      message = `Field hit ${s}! Pays 1:1.`;
    } else {
      payout = 0;
      status = "lose";
      message = `Rolled ${s} — outside the Field.`;
    }
  } else if (normalizedChoice === "any7") {
    if (comeOut.sum === 7) {
      payout = bet * 5;
      status = "win";
      message = "Big Red 7! Any Seven pays 4:1.";
    } else {
      payout = 0;
      status = "lose";
      message = `Rolled ${comeOut.sum} (${comeOut.die1}+${comeOut.die2}). Needed 7.`;
    }
  } else if (normalizedChoice === "yo11") {
    if (comeOut.sum === 11) {
      payout = bet * 16;
      status = "win";
      message = "Yo-Eleven (11)! Pays 15:1.";
    } else {
      payout = 0;
      status = "lose";
      message = `Rolled ${comeOut.sum} (${comeOut.die1}+${comeOut.die2}). Needed 11.`;
    }
  } else if (normalizedChoice === "snakeeyes") {
    if (comeOut.sum === 2) {
      payout = bet * 31;
      status = "win";
      message = "Snake Eyes (1+1)! Pays 30:1.";
    } else {
      payout = 0;
      status = "lose";
      message = `Rolled ${comeOut.sum} (${comeOut.die1}+${comeOut.die2}). Needed 2.`;
    }
  }

  const finalRoll = rolls[rolls.length - 1];
  return {
    payout,
    result: {
      game: "craps",
      choice: normalizedChoice,
      comeOut,
      point,
      rolls,
      finalRoll,
      number: finalRoll.sum,
      outcome: status,
      message,
    },
  };
}

function cardOrderValue(rank) {
  if (rank === "A") return 14;
  if (rank === "K") return 13;
  if (rank === "Q") return 12;
  if (rank === "J") return 11;
  return Number(rank);
}

function evaluateThreeCardHand(cards) {
  const vals = cards.map((c) => cardOrderValue(c.rank)).sort((a, b) => b - a);
  const suits = new Set(cards.map((c) => c.suit));
  const isFlush = suits.size === 1;

  const isStandardStraight = vals[0] - vals[1] === 1 && vals[1] - vals[2] === 1;
  const isWheelStraight = vals[0] === 14 && vals[1] === 3 && vals[2] === 2;
  const isStraight = isStandardStraight || isWheelStraight;
  const straightHigh = isWheelStraight ? 3 : vals[0];

  const isTrips = vals[0] === vals[1] && vals[1] === vals[2];
  const isPair = vals[0] === vals[1] || vals[1] === vals[2] || vals[0] === vals[2];

  let category = 0;
  let label = `${cards.slice().sort((a, b) => cardOrderValue(b.rank) - cardOrderValue(a.rank))[0].rank} High`;
  let tiebreakers = vals;

  if (isStraight && isFlush) {
    category = 5;
    label = "Straight Flush";
    tiebreakers = [straightHigh];
  } else if (isTrips) {
    category = 4;
    label = "Three of a Kind";
    tiebreakers = [vals[0]];
  } else if (isStraight) {
    category = 3;
    label = "Straight";
    tiebreakers = [straightHigh];
  } else if (isFlush) {
    category = 2;
    label = "Flush";
    tiebreakers = vals;
  } else if (isPair) {
    category = 1;
    label = "Pair";
    const pairVal = vals[0] === vals[1] ? vals[0] : vals[1];
    const kicker = vals[0] === vals[1] ? vals[2] : vals[0];
    tiebreakers = [pairVal, kicker];
  }

  return { category, label, tiebreakers };
}

function compareThreeCardHands(playerEval, dealerEval) {
  if (playerEval.category !== dealerEval.category) {
    return playerEval.category > dealerEval.category ? 1 : -1;
  }
  const len = Math.max(playerEval.tiebreakers.length, dealerEval.tiebreakers.length);
  for (let i = 0; i < len; i += 1) {
    const p = playerEval.tiebreakers[i] ?? 0;
    const d = dealerEval.tiebreakers[i] ?? 0;
    if (p !== d) return p > d ? 1 : -1;
  }
  return 0;
}

export function playThreeCardPoker(randomInt, bet, choice) {
  const normalizedChoice = String(choice || "ante").toLowerCase();
  if (!THREECARD_CHOICES.includes(normalizedChoice)) {
    throw new Error("Choose ante or pairplus for Three Card Poker.");
  }

  const deck = createShuffledDeck(randomInt);
  const playerCards = deck.slice(0, 3);
  const dealerCards = deck.slice(3, 6);
  const playerEval = evaluateThreeCardHand(playerCards);
  const dealerEval = evaluateThreeCardHand(dealerCards);
  const dealerQualifies = dealerEval.category >= 1 || dealerEval.tiebreakers[0] >= 12;

  let payout = 0;
  let outcome = "lose";
  let message = "";

  if (normalizedChoice === "pairplus") {
    const bonusMultMap = { 5: 41, 4: 31, 3: 7, 2: 4, 1: 2, 0: 0 };
    const totalMult = bonusMultMap[playerEval.category] ?? 0;
    payout = totalMult > 0 ? bet * totalMult : 0;
    outcome = payout > 0 ? "win" : "lose";
    message =
      payout > 0
        ? `${playerEval.label}! Pair Plus pays ${totalMult - 1}:1.`
        : `${playerEval.label} — Pair or better required for Pair Plus.`;
  } else {
    // Ante vs Dealer showdown with automatic Ante Bonus (SF 5:1, Trips 4:1, Straight 1:1)
    const anteBonusMult =
      playerEval.category === 5 ? 5 : playerEval.category === 4 ? 4 : playerEval.category === 3 ? 1 : 0;
    const bonusPayout = bet * anteBonusMult;
    const cmp = compareThreeCardHands(playerEval, dealerEval);

    if (!dealerQualifies) {
      payout = Math.round(bet * 1.5) + bonusPayout;
      outcome = "win";
      message = `Dealer does not qualify (${dealerEval.label}) — ${playerEval.label} collects!`;
    } else if (cmp > 0) {
      payout = bet * 2 + bonusPayout;
      outcome = "win";
      message = `${playerEval.label} beats Dealer's ${dealerEval.label}!${anteBonusMult ? ` +${anteBonusMult}:1 Ante Bonus!` : ""}`;
    } else if (cmp === 0) {
      payout = bet + bonusPayout;
      outcome = bonusPayout > 0 ? "win" : "push";
      message = `Exact tie (${playerEval.label}) — stake pushes.${anteBonusMult ? ` +${anteBonusMult}:1 Ante Bonus!` : ""}`;
    } else {
      payout = bonusPayout;
      outcome = payout > bet ? "win" : "lose";
      message = `Dealer's ${dealerEval.label} beats your ${playerEval.label}.`;
    }
  }

  return {
    payout,
    result: {
      game: "threecard",
      choice: normalizedChoice,
      playerCards,
      dealerCards,
      playerHand: playerEval.label,
      dealerHand: dealerEval.label,
      dealerQualifies,
      outcome,
      message,
    },
  };
}

export function normalizeRouletteChoices(choice) {
  if (!Array.isArray(choice)) {
    if (Number.isInteger(choice) && choice >= 0 && choice <= 36) {
      return { isMulti: false, picks: [choice] };
    }
    const outside = typeof choice === "string" ? choice.toLowerCase() : "";
    if (ROULETTE_OUTSIDE_CHOICES.includes(outside)) {
      return { isMulti: false, picks: [outside] };
    }
    throw new Error("Choose a valid roulette number or outside bet.");
  }

  if (choice.length === 0 || choice.length > 46) {
    throw new Error("Choose 1 or more unique roulette numbers (0–36) or outside bets.");
  }

  const seen = new Set();
  const picks = [];
  for (const item of choice) {
    if (Number.isInteger(item) && item >= 0 && item <= 36) {
      if (seen.has(item)) {
        throw new Error("Duplicate roulette picks are not allowed.");
      }
      seen.add(item);
      picks.push(item);
      continue;
    }
    const outside = typeof item === "string" ? item.toLowerCase() : "";
    if (ROULETTE_OUTSIDE_CHOICES.includes(outside)) {
      if (seen.has(outside)) {
        throw new Error("Duplicate roulette picks are not allowed.");
      }
      seen.add(outside);
      picks.push(outside);
      continue;
    }
    throw new Error("Choose 1 or more unique roulette numbers (0–36) or outside bets.");
  }

  return { isMulti: true, picks };
}

function evaluateSingleRoulettePick(number, color, bet, pick) {
  if (typeof pick === "number") {
    const won = number === pick;
    return {
      won,
      payout: won ? bet * 36 : 0,
      betType: "straight",
      label: `#${pick}`,
      choice: pick,
    };
  }

  const outside = pick;
  let won = false;
  let mult = 2;
  let label = outside.toUpperCase();
  if (outside === "red") {
    won = color === "red";
    label = "Red";
  } else if (outside === "black") {
    won = color === "black";
    label = "Black";
  } else if (outside === "even") {
    won = number !== 0 && number % 2 === 0;
    label = "Even";
  } else if (outside === "odd") {
    won = number % 2 === 1;
    label = "Odd";
  } else if (outside === "low") {
    won = number >= 1 && number <= 18;
    label = "1–18";
  } else if (outside === "high") {
    won = number >= 19 && number <= 36;
    label = "19–36";
  } else if (outside === "dozen1") {
    won = number >= 1 && number <= 12;
    mult = 3;
    label = "1st Dozen (1–12)";
  } else if (outside === "dozen2") {
    won = number >= 13 && number <= 24;
    mult = 3;
    label = "2nd Dozen (13–24)";
  } else if (outside === "dozen3") {
    won = number >= 25 && number <= 36;
    mult = 3;
    label = "3rd Dozen (25–36)";
  }

  return {
    won,
    payout: won ? bet * mult : 0,
    betType: "outside",
    mult,
    label,
    choice: outside,
  };
}

export function playRouletteChoice(randomInt, bet, choice) {
  const { isMulti, picks } = normalizeRouletteChoices(choice);
  const number = randomInt(37);
  const color = number === 0 ? "green" : ROULETTE_RED_NUMBERS.has(number) ? "red" : "black";

  if (!isMulti) {
    const single = evaluateSingleRoulettePick(number, color, bet, picks[0]);
    if (single.betType === "straight") {
      return {
        payout: single.payout,
        result: {
          number,
          color,
          choice: single.choice,
          betType: "straight",
          message: single.won ? `Exact hit! Number ${number} pays 35:1.` : `The ball landed on ${number}.`,
        },
      };
    }
    return {
      payout: single.payout,
      result: {
        number,
        color,
        choice: single.choice,
        betType: "outside",
        message: single.won
          ? `${number} (${color.toUpperCase()}) hits ${single.label}! Pays ${single.mult - 1}:1.`
          : `The ball landed on ${number} (${color.toUpperCase()}). ${single.label} missed.`,
      },
    };
  }

  let totalPayout = 0;
  const winningChoices = [];
  const hitLabels = [];
  for (const pick of picks) {
    const outcome = evaluateSingleRoulettePick(number, color, bet, pick);
    totalPayout += outcome.payout;
    if (outcome.won) {
      winningChoices.push(outcome.choice);
      hitLabels.push(outcome.label);
    }
  }

  const totalWager = bet * picks.length;
  return {
    payout: totalPayout,
    result: {
      number,
      color,
      choice: picks,
      choices: picks,
      winningChoices,
      totalWager,
      betType: "multi",
      message:
        winningChoices.length > 0
          ? `Ball landed on ${number} (${color.toUpperCase()})! ${winningChoices.length} of ${picks.length} picks hit (${hitLabels.join(", ")}).`
          : `The ball landed on ${number} (${color.toUpperCase()}). ${picks.length} pick${picks.length === 1 ? "" : "s"} missed.`,
    },
  };
}
