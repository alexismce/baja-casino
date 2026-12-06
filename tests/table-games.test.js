import test from "node:test";
import assert from "node:assert/strict";
import {
  playBaccarat,
  playCraps,
  playRouletteChoice,
  playThreeCardPoker,
} from "../src/table-games.js";

function makeDeterministicRng(values) {
  let idx = 0;
  return (max) => {
    const val = values[idx % values.length];
    idx += 1;
    return val % max;
  };
}

function makeSeededRng(seed) {
  let s = seed >>> 0;
  return (max) => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s % max;
  };
}

test("playBaccarat resolves Punto Banco hands, payouts, tie pushes, and invalid choices", () => {
  assert.throws(() => playBaccarat(() => 0, 10, "invalid"), /player, banker, or tie/i);

  const playerOutcome = playBaccarat(makeDeterministicRng([0, 1, 2, 3, 4, 5, 6, 7]), 20, "player");
  assert.equal(playerOutcome.result.game, "baccarat");
  assert.equal(playerOutcome.result.choice, "player");
  assert.ok(["player", "banker", "tie"].includes(playerOutcome.result.winner));
  assert.ok(playerOutcome.result.playerCards.length >= 2 && playerOutcome.result.playerCards.length <= 3);
  assert.ok(playerOutcome.result.bankerCards.length >= 2 && playerOutcome.result.bankerCards.length <= 3);
  assert.ok(playerOutcome.result.playerTotal >= 0 && playerOutcome.result.playerTotal <= 9);
  assert.ok(playerOutcome.result.bankerTotal >= 0 && playerOutcome.result.bankerTotal <= 9);

  // Find a deterministic seed that produces a Tie hand and verify tie push vs tie 8:1 win
  let tieSeed = null;
  for (let seed = 1; seed < 500; seed += 1) {
    const sample = playBaccarat(makeSeededRng(seed), 100, "banker");
    if (sample.result.winner === "tie") {
      tieSeed = seed;
      break;
    }
  }
  assert.ok(tieSeed !== null, "should find a deterministic Tie seed");

  const tiePush = playBaccarat(makeSeededRng(tieSeed), 100, "banker");
  assert.equal(tiePush.result.winner, "tie");
  assert.equal(tiePush.result.outcome, "push");
  assert.equal(tiePush.payout, 100);

  const tieWin = playBaccarat(makeSeededRng(tieSeed), 10, "tie");
  assert.equal(tieWin.result.winner, "tie");
  assert.equal(tieWin.result.outcome, "win");
  assert.equal(tieWin.payout, 90);
});

test("playCraps supports Pass Line point progression, Field, and prop wagers", () => {
  assert.throws(() => playCraps(() => 0, 10, "unknown"), /valid Craps bet/i);

  // rng returning 0 gives 1+1 = 2 (Snake Eyes)
  const snakeEyes = playCraps(() => 0, 10, "snakeeyes");
  assert.equal(snakeEyes.result.outcome, "win");
  assert.equal(snakeEyes.payout, 310);

  const fieldDouble = playCraps(() => 0, 10, "field");
  assert.equal(fieldDouble.result.outcome, "win");
  assert.equal(fieldDouble.payout, 30);

  // rng [2, 2] -> die1=3, die2=3 (sum 6 -> point 6); [1, 1] -> sum 4; [2, 2] -> sum 6 (hit point!)
  const passPointWin = playCraps(makeDeterministicRng([2, 2, 1, 1, 2, 2]), 25, "pass");
  assert.equal(passPointWin.result.point, 6);
  assert.equal(passPointWin.result.rolls.length, 3);
  assert.equal(passPointWin.result.outcome, "win");
  assert.equal(passPointWin.payout, 50);

  // rng [2, 2] -> sum 6 (point 6); [2, 3] -> 3+4 = 7 (7 out!)
  const passSevenOut = playCraps(makeDeterministicRng([2, 2, 2, 3]), 25, "pass");
  assert.equal(passSevenOut.result.point, 6);
  assert.equal(passSevenOut.result.rolls.length, 2);
  assert.equal(passSevenOut.result.outcome, "lose");
  assert.equal(passSevenOut.payout, 0);

  // Yo-11: die1=5 (index 4), die2=6 (index 5) -> sum 11
  const yoWin = playCraps(makeDeterministicRng([4, 5]), 10, "yo11");
  assert.equal(yoWin.result.outcome, "win");
  assert.equal(yoWin.payout, 160);
});

test("playThreeCardPoker deals 3-card hands and evaluates Ante + Pair Plus rules", () => {
  assert.throws(() => playThreeCardPoker(() => 0, 10, "bad"), /ante or pairplus/i);

  const anteRes = playThreeCardPoker(makeDeterministicRng([1, 5, 9, 13, 17, 21]), 20, "ante");
  assert.equal(anteRes.result.game, "threecard");
  assert.equal(anteRes.result.playerCards.length, 3);
  assert.equal(anteRes.result.dealerCards.length, 3);
  assert.equal(typeof anteRes.result.dealerQualifies, "boolean");
  assert.ok(["win", "lose", "push"].includes(anteRes.result.outcome));

  const pairPlusRes = playThreeCardPoker(makeDeterministicRng([0, 1, 2, 3, 4, 5]), 10, "pairplus");
  assert.equal(pairPlusRes.result.choice, "pairplus");
  assert.ok(pairPlusRes.payout >= 0);
});

test("playRouletteChoice settles straight numbers and outside bets accurately", () => {
  assert.throws(() => playRouletteChoice(() => 0, 10, "split99"), /valid roulette number/i);

  const straightHit = playRouletteChoice(() => 17, 10, 17);
  assert.equal(straightHit.payout, 360);
  assert.equal(straightHit.result.betType, "straight");

  // 1 is red, odd, low (1-18), dozen1
  const redWin = playRouletteChoice(() => 1, 10, "red");
  assert.equal(redWin.payout, 20);
  assert.equal(redWin.result.betType, "outside");

  const dozen1Win = playRouletteChoice(() => 12, 10, "dozen1");
  assert.equal(dozen1Win.payout, 30);

  // Zero always loses outside bets
  const zeroLossRed = playRouletteChoice(() => 0, 10, "red");
  const zeroLossEven = playRouletteChoice(() => 0, 10, "even");
  assert.equal(zeroLossRed.payout, 0);
  assert.equal(zeroLossEven.payout, 0);

  // Multi-number straight + outside combination: 17 is Black, Odd, Low (1-18), 2nd Dozen
  const multiHit = playRouletteChoice(() => 17, 10, [0, 7, 17, "black", "dozen2"]);
  assert.equal(multiHit.result.betType, "multi");
  assert.deepEqual(multiHit.result.choices, [0, 7, 17, "black", "dozen2"]);
  assert.deepEqual(multiHit.result.winningChoices, [17, "black", "dozen2"]);
  assert.equal(multiHit.result.totalWager, 50);
  // 17 straight (360) + black (20) + dozen2 (30) = 410
  assert.equal(multiHit.payout, 410);

  const multiMiss = playRouletteChoice(() => 2, 10, [0, 7, 17, "red"]);
  assert.equal(multiMiss.payout, 0);
  assert.deepEqual(multiMiss.result.winningChoices, []);

  assert.throws(() => playRouletteChoice(() => 0, 10, []), /1 or more unique roulette/i);
  assert.throws(() => playRouletteChoice(() => 0, 10, [7, 7]), /Duplicate roulette picks/i);
  assert.throws(() => playRouletteChoice(() => 0, 10, [7, 37]), /1 or more unique roulette/i);
});
