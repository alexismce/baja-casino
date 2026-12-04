import test from "node:test";
import assert from "node:assert/strict";
import {
  THEME_SYMBOLS,
  getSlotConfiguration,
  spinReels,
  spinFortuneReels,
} from "../src/rng/slots.js";

function sequenceRng(indices) {
  let cursor = 0;
  return (max) => {
    const val = indices[cursor % indices.length];
    cursor += 1;
    return val % max;
  };
}

test("spinReels uses theme-specific symbol weights and paytables for roaring, aztec, and cyber", () => {
  // In aztec, index 0..1 = SEVEN (weight 2), index 2..4 = WILD (weight 3), index 14..18 = SUN (weight 5, 3-of-a-kind = 2x)
  const aztecSunSpin = spinReels(10, sequenceRng([14]), "aztec");
  assert.equal(aztecSunSpin.result.theme, "aztec");
  assert.equal(aztecSunSpin.result.reels[0][0], "SUN");
  // All 10 paylines match 5 SUNs (10x lineBet = 100 each = 1000) + 6 bonus lines (10 each = 60)
  assert.equal(aztecSunSpin.result.linePayout, 1000);
  assert.equal(aztecSunSpin.result.bonusPayout, 60);
  assert.equal(aztecSunSpin.payout, 1060);

  // Cyber theme uses BYTE, CHIP, CRATE, GATE
  const cyberSpin = spinReels(5, sequenceRng([5]), "cyber");
  assert.equal(cyberSpin.result.theme, "cyber");
  assert.equal(cyberSpin.result.reels[0][0], "BYTE");
  assert.equal(cyberSpin.result.linePayout, 150); // 10 lines * 3x * 5
});

test("WILD symbols substitute for base theme symbols on paylines and pay 10x for 5 WILDs", () => {
  // Roaring strip: SEVEN(0,1), WILD(2,3,4), WATERMELON(5,6,7), ...
  // Row 1 (middle row, payline 1) gets: WILD, WATERMELON, WATERMELON, SEVEN, SEVEN
  // Cols 0,1,2 form 3-of-a-kind WATERMELON via WILD substitution (1x lineBet)
  const gridIndices = [
    0, 0, 0, 0, 0, // row 0: SEVEN x5
    2, 5, 5, 0, 0, // row 1: WILD, WATERMELON, WATERMELON, SEVEN, SEVEN -> 3 WATERMELONs
    0, 0, 0, 0, 0, // row 2: SEVEN x5
  ];
  const spin = spinReels(4, sequenceRng(gridIndices), "roaring");
  const line1 = spin.result.paylines.find((w) => w.line === 1);
  assert.ok(line1, "Payline 1 should win via WILD substitution");
  assert.equal(line1.symbol, "WATERMELON");
  assert.equal(line1.symbols, 3);
  assert.equal(line1.payout, 4);

  // Pure 5 WILDs pays 10x per line
  const allWilds = spinReels(2, sequenceRng([2]), "roaring");
  assert.equal(allWilds.result.paylines[0].symbol, "WILD");
  assert.equal(allWilds.result.paylines[0].multiplier, 10);
});

test("spinFortuneReels forwards theme configuration and preserves wheel triggers", () => {
  // Sequence: grid picks SUN (14), bonus picks SUN (14), wheel trigger = 0 (triggered), wheel index = 5 (10x)
  const rng = sequenceRng([
    ...Array(24).fill(14),
    0,
    5,
  ]);
  const result = spinFortuneReels(3, rng, "aztec");
  assert.equal(result.result.theme, "aztec");
  assert.equal(result.result.fortuneWheel.triggered, true);
  assert.equal(result.result.fortuneWheel.multiplier, 10);
  assert.equal(result.result.fortuneWheel.payout, 30);
});

test("getSlotConfiguration exposes theme paytables and falls back cleanly for unknown themes", () => {
  const cyberCfg = getSlotConfiguration("cyber");
  assert.equal(cyberCfg.theme, "cyber");
  assert.ok(cyberCfg.paytable.BYTE);
  assert.deepEqual(cyberCfg.availableThemes, Object.keys(THEME_SYMBOLS));

  const fallbackCfg = getSlotConfiguration("nonexistent");
  assert.equal(fallbackCfg.theme, null);
  assert.ok(fallbackCfg.paytable.CHERRY);
});