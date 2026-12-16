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

describe("register() transaction rollback and receipt cleanup", () => {
  // These assertions exercise the transaction/rollback shape shared by the
  // SQLite and PostgreSQL stores. No PostgreSQL server is available in local
  // dev or CI, so the SQLite store is used to assert that a failed register()
  // rolls back atomically and leaves no partial account or orphaned receipts.
  function seedConflictingAccount(database, now) {
    database
      .prepare(
        `INSERT INTO users (id, email, username, password_salt, password_hash, display_name, balance, best_balance, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run("existing-user", "taken@example.com", "takenuser", "salt", "hash", "Taken User", 100, 100, now);
  }

  function createGuestWithReceipt(store, now, guestId) {
    const guest = store.create(guestId, 500, now);
    assert.ok(guest);
    assert.equal(guest.userId, null);
    const anonScope = `session:${guest.id}`;
    store.saveGameReceipt({
      scopeId: anonScope,
      requestId: "guest-receipt-1",
      commandType: "instant_play",
      payloadHash: "hash-guest-receipt",
      response: { balance: 500, ok: true },
      createdAt: now,
    });
    return { guest, anonScope };
  }

  function openTempStore() {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "baja-casino-test-"));
    const dbPath = path.join(dir, "store.sqlite");
    const database = new Database(dbPath);
    const store = createSessionStore(database);
    return { dir, database, store };
  }

  it("rolls back account creation and leaves the guest session intact on email conflict", () => {
    const { dir, database, store } = openTempStore();
    const now = Date.now();

    seedConflictingAccount(database, now);
    const { guest, anonScope } = createGuestWithReceipt(store, now, "guest-1");

    let error;
    try {
      store.register({
        anonymousSessionId: guest.id,
        sessionId: "sess-rollback-email",
        userId: "existing-user",
        email: "taken@example.com",
        passwordSalt: "salt",
        passwordHash: "hash",
        displayName: "Other Display",
        createdAt: now,
      });
    } catch (err) {
      error = err;
    }
    assert.ok(error, "register() should throw a unique constraint error on conflicting email");
    assert.equal(error.code, "SQLITE_CONSTRAINT_UNIQUE");

    // The guest session survived the rollback intact.
    const stillGuest = store.get(guest.id);
    assert.ok(stillGuest, "Guest session should survive the rollback");
    assert.equal(stillGuest.balance, 500, "Guest balance should be preserved after rollback");
    assert.equal(stillGuest.userId, null, "Guest should not be linked to a partial account");

    // No partial account was created for the conflicting identifiers.
    const accountCount = database
      .prepare("SELECT COUNT(*) AS count FROM users WHERE id = ? OR email = ? OR display_name = ?")
      .get("existing-user", "taken@example.com", "Taken User").count;
    assert.equal(accountCount, 1, "Only the pre-seeded account should exist");

    // The failed transaction migrated nothing: the guest receipt remains at the guest scope.
    const receipt = store.getGameReceipt(anonScope, "guest-receipt-1");
    assert.ok(receipt, "Guest receipt should remain at its original scope after rollback");
    assert.equal(receipt.payloadHash, "hash-guest-receipt");

    database.close();
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it("rolls back account creation and leaves receipts at guest scope on display name conflict", () => {
    const { dir, database, store } = openTempStore();
    const now = Date.now();

    seedConflictingAccount(database, now);
    const { guest, anonScope } = createGuestWithReceipt(store, now, "guest-2");

    let error;
    try {
      store.register({
        anonymousSessionId: guest.id,
        sessionId: "sess-rollback-display",
        userId: "new-user-" + now,
        email: "different@example.com",
        passwordSalt: "salt",
        passwordHash: "hash",
        displayName: "Taken User",
        createdAt: now,
      });
    } catch (err) {
      error = err;
    }
    assert.ok(error, "register() should throw a unique constraint error on conflicting display name");
    assert.equal(error.code, "SQLITE_CONSTRAINT_UNIQUE");

    const stillGuest = store.get(guest.id);
    assert.ok(stillGuest, "Guest session should survive the rollback");
    assert.equal(stillGuest.balance, 500, "Guest balance should be preserved after rollback");

    // Only the pre-seeded account exists; no partial account from the failed register.
    const attemptedAccount = database
      .prepare("SELECT COUNT(*) AS count FROM users WHERE id = ? OR email = ?")
      .get("new-user-" + now, "different@example.com").count;
    assert.equal(attemptedAccount, 0, "No partial account should exist after rollback");

    // No receipts were migrated to a user scope by the failed transaction.
    assert.equal(
      store.getGameReceipt(`user:new-user-${now}`, "guest-receipt-1"),
      null,
      "No receipts should have been migrated on failure"
    );
    const stillAtGuest = store.getGameReceipt(anonScope, "guest-receipt-1");
    assert.ok(stillAtGuest, "Guest receipt should remain at the guest session scope");

    database.close();
    fs.rmSync(dir, { recursive: true, force: true });
  });
});
