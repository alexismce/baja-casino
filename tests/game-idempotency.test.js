import test from "node:test";
import assert from "node:assert/strict";
import {
  commandScope,
  hashCommandPayload,
  normalizeInstantGameCommand,
  stableSerialize,
} from "../src/application/game-idempotency.js";

test("produces identical idempotencyKey regardless of key order or undefined fields", () => {
  const cmdA = normalizeInstantGameCommand({
    game: "lucky-slots",
    bet: 0,
    currency: "usd",
    fortune: undefined,
    choice: "red",
  });

  const cmdB = normalizeInstantGameCommand({
    choice: "red",
    currency: " USD ",
    bet: -0,
    game: "lucky-slots",
    useFreeSpin: undefined,
  });

  assert.equal(cmdA.bet, 0);
  assert.equal(cmdB.bet, 0);
  assert.equal(cmdA.currency, "USD");
  assert.equal(cmdA.idempotencyKey, cmdB.idempotencyKey);
});

test("preserves explicit idempotencyKey when provided", () => {
  const cmd = normalizeInstantGameCommand({
    game: "lucky-slots",
    idempotencyKey: "  req-123456789012345  ",
  });

  assert.equal(cmd.idempotencyKey, "req-123456789012345");
});

test("stableSerialize drops undefined object keys and normalizes arrays/NaN", () => {
  assert.equal(stableSerialize({ b: 2, a: undefined, c: 1 }), '{"b":2,"c":1}');
  assert.equal(stableSerialize([1, undefined, Number.NaN]), '[1,null,"NaN"]');
});

test("hashCommandPayload is deterministic across key ordering", () => {
  const h1 = hashCommandPayload({ b: 1, a: 2 });
  const h2 = hashCommandPayload({ a: 2, b: 1 });
  assert.equal(h1, h2);
});

test("commandScope builds deterministic actor:game scope", () => {
  assert.equal(
    commandScope({ accountId: "acc_42", game: "tenochtitlan" }),
    "b04c997d6b5474fe84539eed8d150c8ba41a5c4b4e3caecf196aef864af2710d",
  );
  assert.equal(commandScope({}), "anonymous:global");
});
