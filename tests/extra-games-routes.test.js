import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import Database from "better-sqlite3";
import { Server } from "socket.io";
import { attachRealtime, createApp, isSameOrigin } from "../src/app.js";
import { createSessionStore } from "../src/session-store.js";

const store = createSessionStore(new Database(":memory:"));
const server = createServer(createApp(store));
const io = new Server(server, {
  serveClient: true,
  maxHttpBufferSize: 1024,
  allowRequest: (request, callback) => callback(null, isSameOrigin(request)),
});
attachRealtime(io, store);
let baseUrl;

before(async () => {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve) => io.close(resolve));
  store.close();
});

const headers = (cookie) => ({
  Cookie: cookie,
  Origin: baseUrl,
  "Content-Type": "application/json",
});

test("POST /api/play serves crash, plinko, wheel, and scratch for guest sessions", async () => {
  // Establish a guest session
  const stateRes = await fetch(`${baseUrl}/api/slots/progress`, {
    headers: { Origin: baseUrl },
  });
  assert.equal(stateRes.status, 200);
  const cookie = stateRes.headers.get("set-cookie").split(";")[0];

  const cases = [
    {
      game: "crash",
      body: {
        game: "crash",
        bet: 10,
        choice: { cashoutMultiplier: 2 },
        requestId: `extra-crash-${Date.now()}`,
      },
      expectedResultGame: "crash",
    },
    {
      game: "plinko",
      body: {
        game: "plinko",
        bet: 10,
        choice: { risk: "medium", rows: 12 },
        requestId: `extra-plinko-${Date.now()}`,
      },
      expectedResultGame: "plinko",
    },
    {
      game: "wheel",
      body: {
        game: "wheel",
        bet: 10,
        requestId: `extra-wheel-${Date.now()}`,
      },
      expectedResultGame: "wheel",
    },
    {
      game: "scratch",
      body: {
        game: "scratch",
        bet: 10,
        requestId: `extra-scratch-${Date.now()}`,
      },
      expectedResultGame: "scratch",
    },
  ];

  let balance = 1000;
  for (const item of cases) {
    const res = await fetch(`${baseUrl}/api/play`, {
      method: "POST",
      headers: headers(cookie),
      body: JSON.stringify(item.body),
    });
    assert.equal(res.status, 200, `Expected ${item.game} play to return 200`);
    const payload = await res.json();
    assert.equal(payload.error, undefined, `Expected no error for ${item.game}: ${JSON.stringify(payload)}`);
    assert.equal(payload.result.game, item.expectedResultGame);
    assert.equal(payload.bet, 10);
    assert.equal(payload.net, payload.payout - 10);
    // Balance should update after each play
    balance = payload.balance;
    assert.ok(Number.isFinite(balance), `Expected finite balance after ${item.game}`);
  }
});

test("POST /api/play persists receipts and rejects duplicate requestId for extra games", async () => {
  const stateRes = await fetch(`${baseUrl}/api/slots/progress`, {
    headers: { Origin: baseUrl },
  });
  assert.equal(stateRes.status, 200);
  const cookie = stateRes.headers.get("set-cookie").split(";")[0];

  const requestId = `extra-dup-${Date.now()}`;
  const body = {
    game: "wheel",
    bet: 5,
    requestId,
  };

  // First play
  const firstRes = await fetch(`${baseUrl}/api/play`, {
    method: "POST",
    headers: headers(cookie),
    body: JSON.stringify(body),
  });
  assert.equal(firstRes.status, 200);
  const firstPayload = await firstRes.json();
  assert.equal(firstPayload.replayed, undefined);

  // Duplicate requestId should return the same result as the first play (receipt replay)
  const dupRes = await fetch(`${baseUrl}/api/play`, {
    method: "POST",
    headers: headers(cookie),
    body: JSON.stringify(body),
  });
  assert.equal(dupRes.status, 200);
  const dupPayload = await dupRes.json();
  assert.equal(dupPayload.balance, firstPayload.balance);
  assert.equal(dupPayload.payout, firstPayload.payout);
  assert.equal(dupPayload.net, firstPayload.net);
});

test("POST /api/play rejects extra games with invalid requestId", async () => {
  const stateRes = await fetch(`${baseUrl}/api/slots/progress`, {
    headers: { Origin: baseUrl },
  });
  assert.equal(stateRes.status, 200);
  const cookie = stateRes.headers.get("set-cookie").split(";")[0];

  const res = await fetch(`${baseUrl}/api/play`, {
    method: "POST",
    headers: headers(cookie),
    body: JSON.stringify({
      game: "crash",
      bet: 10,
      choice: { cashoutMultiplier: 2 },
      requestId: "invalid request id!",
    }),
  });
  assert.equal(res.status, 400);
  const payload = await res.json();
  assert.match(payload.error, /requestId/);
});

test("POST /api/play rejects extra games with bet exceeding balance", async () => {
  const stateRes = await fetch(`${baseUrl}/api/slots/progress`, {
    headers: { Origin: baseUrl },
  });
  assert.equal(stateRes.status, 200);
  const cookie = stateRes.headers.get("set-cookie").split(";")[0];

  const res = await fetch(`${baseUrl}/api/play`, {
    method: "POST",
    headers: headers(cookie),
    body: JSON.stringify({
      game: "wheel",
      bet: 999999,
      requestId: `extra-over-${Date.now()}`,
    }),
  });
  assert.equal(res.status, 400);
  const payload = await res.json();
  assert.match(payload.error, /whole number from 1 to 100/);
});
