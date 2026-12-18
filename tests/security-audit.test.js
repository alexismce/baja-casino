import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { Server } from "socket.io";
import { io as ioClient } from "socket.io-client";
import Database from "better-sqlite3";
import { attachRealtime, createApp } from "../src/app.js";
import { createSessionStore } from "../src/session-store.js";
import {
  resetOperatorControlsForTest,
  setGameDisabled,
  setMaintenanceMode,
} from "../src/operator-controls.js";

test("socket handlers reject malformed payloads safely and enforce operator pauses mid-hand", async () => {
  resetOperatorControlsForTest();
  const store = createSessionStore(new Database(":memory:"));
  const server = createServer(createApp(store));
  const io = new Server(server);
  attachRealtime(io, store);

  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}`;

  const stateRes = await fetch(`${baseUrl}/api/state`);
  const cookie = stateRes.headers.get("set-cookie").split(";")[0];

  const socket = ioClient(baseUrl, {
    extraHeaders: { Cookie: cookie, Origin: baseUrl },
    transports: ["websocket"],
  });

  try {
    await new Promise((resolve, reject) => {
      socket.once("connect", resolve);
      socket.once("connect_error", reject);
    });

    // 1. Malformed payloads on mutating socket events should emit game_error rather than crashing
    for (const [eventName, badPayload] of [
      ["place_bet", null],
      ["place_bet", ["not", "an", "object"]],
      ["blackjack_deal", "bad-string"],
      ["blackjack_action", 42],
      ["video_poker_deal", null],
      ["video_poker_draw", false],
    ]) {
      const errPromise = new Promise((resolve) => socket.once("game_error", resolve));
      socket.emit(eventName, badPayload);
      const err = await errPromise;
      assert.equal(err.error, "Invalid request payload.");
    }

    // 2. Start a video poker hand, then pause poker mid-hand and verify draw is blocked
    const dealPromise = new Promise((resolve) => socket.once("video_poker_start", resolve));
    socket.emit("video_poker_deal", { bet: 5, requestId: "vp-deal-sec-1" });
    await dealPromise;

    setGameDisabled("poker", true);
    const drawErrPromise = new Promise((resolve) => socket.once("game_error", resolve));
    socket.emit("video_poker_draw", { holds: [0], requestId: "vp-draw-sec-1" });
    const drawErr = await drawErrPromise;
    assert.match(drawErr.error, /disabled/i);

    setGameDisabled("poker", false);
    // Complete poker hand cleanly
    const drawOkPromise = new Promise((resolve, reject) => {
      socket.once("video_poker_result", resolve);
      socket.once("game_error", (err) => reject(new Error(err.error)));
    });
    socket.emit("video_poker_draw", { holds: [0, 1, 2, 3, 4], requestId: "vp-draw-sec-2" });
    await drawOkPromise;

    // 3. Start a blackjack hand (loop until non-natural if needed), then enable maintenance mid-hand
    let activeBlackjack = false;
    for (let attempt = 0; attempt < 10; attempt += 1) {
      const nextEvent = await new Promise((resolve) => {
        const onStart = (data) => {
          socket.off("blackjack_over", onOver);
          resolve({ event: "blackjack_start", data });
        };
        const onOver = (data) => {
          socket.off("blackjack_start", onStart);
          resolve({ event: "blackjack_over", data });
        };
        socket.once("blackjack_start", onStart);
        socket.once("blackjack_over", onOver);
        socket.emit("blackjack_deal", { bet: 5, requestId: `bj-deal-sec-${attempt}` });
      });
      if (nextEvent.event === "blackjack_start") {
        activeBlackjack = true;
        break;
      }
    }
    assert.equal(activeBlackjack, true);

    setMaintenanceMode({ enabled: true, message: "Maintenance pause test" });
    const bjErrPromise = new Promise((resolve) => socket.once("game_error", resolve));
    socket.emit("blackjack_action", { action: "stand", requestId: "bj-act-sec-1" });
    const bjErr = await bjErrPromise;
    assert.match(bjErr.error, /Maintenance pause test/);
  } finally {
    resetOperatorControlsForTest();
    socket.close();
    io.close();
    server.close();
    store.close();
  }
});

test("concurrent /api/play and /api/guest/refill requests serialize via session lock", async () => {
  resetOperatorControlsForTest();
  const db = new Database(":memory:");
  const store = createSessionStore(db);

  // Wrap store.get with a tiny async delay to verify async interleaving cannot double-spend
  let getDelayMs = 0;
  const wrappedStore = new Proxy(store, {
    get(target, prop) {
      if (prop === "get") {
        return async (...args) => {
          if (getDelayMs > 0) {
            await new Promise((r) => setTimeout(r, getDelayMs));
          }
          return target.get(...args);
        };
      }
      const value = target[prop];
      return typeof value === "function" ? value.bind(target) : value;
    },
  });

  const server = createServer(createApp(wrappedStore));
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  try {
    const stateRes = await fetch(`${baseUrl}/api/state`);
    const cookie = stateRes.headers.get("set-cookie").split(";")[0];
    const sessionId = decodeURIComponent(cookie.split("=")[1]);

    // Set guest session balance to exactly 50 credits (< 100 for refill, enough for only one 50-credit bet)
    store.update(sessionId, { balance: 50, blackjack: null, poker: null });
    getDelayMs = 15;

    // 1. Fire two simultaneous 50-credit roulette/coin bets with different requestIds
    const [betA, betB] = await Promise.all([
      fetch(`${baseUrl}/api/play`, {
        method: "POST",
        headers: { Cookie: cookie, Origin: baseUrl, "Content-Type": "application/json" },
        body: JSON.stringify({ game: "dice", bet: 50, choice: 6, requestId: "race-bet-1" }),
      }),
      fetch(`${baseUrl}/api/play`, {
        method: "POST",
        headers: { Cookie: cookie, Origin: baseUrl, "Content-Type": "application/json" },
        body: JSON.stringify({ game: "dice", bet: 50, choice: 6, requestId: "race-bet-2" }),
      }),
    ]);

    const statuses = [betA.status, betB.status].sort((a, b) => a - b);
    const bodyA = await betA.json();
    const bodyB = await betB.json();

    assert.equal(statuses[0], 200);
    if (statuses[1] === 200) {
      // Two 50-credit bets from a 50-credit bankroll can only both succeed if the first won.
      assert.ok(bodyA.payout > 0 || bodyB.payout > 0);
    } else {
      assert.equal(statuses[1], 400);
      const failed = betA.status === 400 ? bodyA : bodyB;
      assert.match(failed.error, /exceed/i);
    }

    const sessionAfterBets = store.get(sessionId);
    assert.ok(sessionAfterBets.balance >= 0);

    // 2. Drop balance to 10 and fire two concurrent /api/guest/refill requests
    getDelayMs = 0;
    store.update(sessionId, { balance: 10, blackjack: null, poker: null });
    getDelayMs = 15;

    const [refillA, refillB] = await Promise.all([
      fetch(`${baseUrl}/api/guest/refill`, {
        method: "POST",
        headers: { Cookie: cookie, Origin: baseUrl },
      }),
      fetch(`${baseUrl}/api/guest/refill`, {
        method: "POST",
        headers: { Cookie: cookie, Origin: baseUrl },
      }),
    ]);

    const refillStatuses = [refillA.status, refillB.status].sort((a, b) => a - b);
    assert.deepEqual(refillStatuses, [200, 409]);
    assert.equal(store.get(sessionId).balance, 1000);
  } finally {
    resetOperatorControlsForTest();
    server.close();
    store.close();
  }
});
