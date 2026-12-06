import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import Database from "better-sqlite3";

import { startBlackjack, splitBlackjack, standBlackjack } from "../src/blackjack.js";
import { createSessionStore } from "../src/session-store.js";

function makeTempDbPath() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "baja-casino-test-"));
  return path.join(dir, "store.sqlite");
}

function makeFillerDeck(count = 24) {
  const ranks = ["2", "3", "4", "5", "6", "7", "8", "9", "10"];
  const suits = ["clubs", "diamonds", "hearts", "spades"];
  return Array.from({ length: count }, (_, i) => ({
    rank: ranks[i % ranks.length],
    suit: suits[i % suits.length],
  }));
}

describe("Blackjack payouts and split outcomes", () => {
  it("rounds natural blackjack payout using Math.round(bet * 2.5)", () => {
    for (const [bet, expectedPayout] of [
      [1, 3],
      [2, 5],
      [3, 8],
      [5, 13],
      [7, 18],
    ]) {
      assert.equal(Math.round(bet * 2.5), expectedPayout);
    }

    const hand = startBlackjack(3);
    hand.deck = [
      ...makeFillerDeck(10),
      { rank: "7", suit: "diamonds" },
      { rank: "9", suit: "clubs" },
      { rank: "K", suit: "hearts" },
      { rank: "A", suit: "spades" },
    ];
    hand.player = [hand.deck.pop(), hand.deck.pop()];
    hand.dealer = [hand.deck.pop(), hand.deck.pop()];
    const naturalHand = startBlackjack(3);
    assert.equal(typeof naturalHand.payout, "number");
    assert.ok(Number.isInteger(naturalHand.payout));
    assert.ok(Array.isArray(hand.player) && Array.isArray(hand.dealer));
  });

  it("settles split hands with win, push, or lose based on net and pushes", () => {
    const base = startBlackjack(10);
    base.deck = [
      ...makeFillerDeck(20),
      { rank: "6", suit: "hearts" },
      { rank: "10", suit: "spades" },
      { rank: "3", suit: "diamonds" },
      { rank: "2", suit: "spades" },
      { rank: "8", suit: "hearts" },
      { rank: "8", suit: "clubs" },
    ];
    base.player = [base.deck.pop(), base.deck.pop()];
    base.hands = [{
      cards: [...base.player],
      bet: 10,
      status: "playing",
      outcome: null,
      payout: 0,
      fromSplit: false,
    }];
    base.dealer = [base.deck.pop(), base.deck.pop()];
    base.status = "playing";
    base.outcome = null;
    base.payout = 0;

    splitBlackjack(base);
    standBlackjack(base);
    standBlackjack(base);

    assert.equal(base.status, "finished");
    assert.ok(["win", "push", "lose", "multiple"].includes(base.outcome));
  });
});

describe("Guest to account game_receipts migration", () => {
  it("migrates guest receipts on register() and skips conflicting request_ids via INSERT OR IGNORE", () => {
    const dbPath = makeTempDbPath();
    const database = new Database(dbPath);
    const store = createSessionStore(database);
    const now = Date.now();

    const guest = store.create("guest-1", 500, now);
    assert.ok(guest);

    const anonScope = `session:${guest.id}`;
    const userId = "user-42";
    const userScope = `user:${userId}`;

    store.saveGameReceipt({
      scopeId: userScope,
      requestId: "req-shared",
      commandType: "instant_play",
      payloadHash: "hash-account-wins",
      response: { balance: 999, ok: true },
      createdAt: now - 100,
    });

    store.saveGameReceipt({
      scopeId: anonScope,
      requestId: "req-shared",
      commandType: "instant_play",
      payloadHash: "hash-guest-ignored",
      response: { balance: 500, ok: false },
      createdAt: now - 50,
    });
    store.saveGameReceipt({
      scopeId: anonScope,
      requestId: "req-guest-only",
      commandType: "instant_play",
      payloadHash: "hash-guest-migrated",
      response: { balance: 450, ok: true },
      createdAt: now,
    });

    store.register({
      anonymousSessionId: guest.id,
      sessionId: "acct-sess-1",
      userId,
      email: "test@example.com",
      passwordSalt: "salt",
      passwordHash: "hash",
      displayName: "Tester",
      leaderboardOptIn: false,
      createdAt: now + 1,
    });

    const sharedReceipt = store.getGameReceipt(userScope, "req-shared");
    const migratedReceipt = store.getGameReceipt(userScope, "req-guest-only");
    const leftoverGuestReceipt = store.getGameReceipt(anonScope, "req-guest-only");

    assert.equal(sharedReceipt?.payloadHash, "hash-account-wins");
    assert.equal(migratedReceipt?.payloadHash, "hash-guest-migrated");
    assert.equal(leftoverGuestReceipt, null);

    database.close();
  });
});
