import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import Database from "better-sqlite3";
import { validatePlayRequest } from "../src/game/service.js";
import { MAX_BET } from "../src/config.js";
import { createApp } from "../src/app.js";
import { createSessionStore } from "../src/session-store.js";
import { resetOperatorControlsForTest } from "../src/operator-controls.js";

test("validatePlayRequest caps multi-pick roulette total wager at MAX_BET", () => {
  const highBalance = 10_000;

  // Single straight-up bet at MAX_BET is valid.
  assert.equal(
    validatePlayRequest(
      { game: "roulette", bet: MAX_BET, choice: 7, requestId: "unit-roul-1" },
      highBalance,
    ),
    null,
  );

  // Multi-pick total at exactly MAX_BET is valid.
  assert.equal(
    validatePlayRequest(
      { game: "roulette", bet: 50, choice: [1, 2], requestId: "unit-roul-2" },
      highBalance,
    ),
    null,
  );

  // 33 x 3 = 99 is within the cap; 34 x 3 = 102 is capped.
  assert.equal(
    validatePlayRequest(
      { game: "roulette", bet: 33, choice: [1, 2, 3], requestId: "unit-roul-3" },
      highBalance,
    ),
    null,
  );
  assert.match(
    validatePlayRequest(
      { game: "roulette", bet: 34, choice: [1, 2, 3], requestId: "unit-roul-4" },
      highBalance,
    ),
    /maximum bet/,
  );

  // A multi-pick total above MAX_BET is rejected before the balance check.
  const overCap = validatePlayRequest(
    { game: "roulette", bet: 100, choice: [5, 14], requestId: "unit-roul-5" },
    highBalance,
  );
  assert.match(overCap, /Your total roulette wager/);
  assert.match(overCap, /100 × 2 = 200/);
  assert.match(overCap, new RegExp(`${MAX_BET} credit maximum bet`));

  // Within the cap but above the balance still reports the balance limit.
  assert.match(
    validatePlayRequest(
      { game: "roulette", bet: 40, choice: [1, 2], requestId: "unit-roul-6" },
      50,
    ),
    /total roulette wager/,
  );
  assert.match(
    validatePlayRequest(
      { game: "roulette", bet: 40, choice: [1, 2], requestId: "unit-roul-7" },
      50,
    ),
    /cannot exceed your balance/,
  );
});

async function startTestServer() {
  resetOperatorControlsForTest();
  const database = new Database(":memory:");
  const store = createSessionStore(database);
  const server = createServer(createApp(store));
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  return { server, store, baseUrl, database };
}

function authHeaders(cookie, origin, forwardedFor) {
  return {
    Cookie: cookie,
    Origin: origin,
    "Content-Type": "application/json",
    ...(forwardedFor ? { "X-Forwarded-For": forwardedFor } : {}),
  };
}

async function stateCookie(baseUrl) {
  const state = await fetch(`${baseUrl}/api/state`);
  assert.equal(state.status, 200);
  return state.headers.get("set-cookie").split(";")[0];
}

test("multi-pick roulette total wager cap is enforced over HTTP (400)", async () => {
  const { server, store, baseUrl } = await startTestServer();
  try {
    const cookie = await stateCookie(baseUrl);
    // Guest session (no login) keeps this test independent of per-account
    // login-failure state exercised by other tests.
    const playHeaders = authHeaders(cookie, baseUrl, "127.0.0.10");
    const play = (body) =>
      fetch(`${baseUrl}/api/play`, {
        method: "POST",
        headers: playHeaders,
        body: JSON.stringify(body),
      });

    // Single straight-up bet at MAX_BET is accepted.
    let res = await play({
      game: "roulette",
      bet: MAX_BET,
      choice: 7,
      requestId: "http-roul-1",
    });
    assert.equal(res.status, 200);

    // A single bet above MAX_BET is rejected.
    res = await play({
      game: "roulette",
      bet: MAX_BET + 1,
      choice: 7,
      requestId: "http-roul-2",
    });
    assert.equal(res.status, 400);
    const overBet = await res.json();
    assert.match(overBet.error, new RegExp(`from 1 to ${MAX_BET}`));

    // Multi-pick total at exactly MAX_BET is accepted.
    res = await play({
      game: "roulette",
      bet: 50,
      choice: [1, 2],
      requestId: "http-roul-3",
    });
    assert.equal(res.status, 200);
    const atCap = await res.json();
    assert.equal(atCap.bet, 100);

    // Multi-pick total above MAX_BET is rejected with a clear 400 message.
    res = await play({
      game: "roulette",
      bet: 100,
      choice: [5, 14],
      requestId: "http-roul-4",
    });
    assert.equal(res.status, 400);
    const overCap = await res.json();
    assert.match(overCap.error, /maximum bet/);
    assert.match(overCap.error, /200/);

    // 33 x 3 = 99 is within the cap; 34 x 3 = 102 is rejected.
    res = await play({
      game: "roulette",
      bet: 33,
      choice: [1, 2, 3],
      requestId: "http-roul-5",
    });
    assert.equal(res.status, 200);
    res = await play({
      game: "roulette",
      bet: 34,
      choice: [1, 2, 3],
      requestId: "http-roul-6",
    });
    assert.equal(res.status, 400);
    const capped = await res.json();
    assert.match(capped.error, /102/);
    assert.match(capped.error, /maximum bet/);
  } finally {
    server.close();
    store.close();
  }
});

test("per-account failed-login lockout returns retry metadata without revealing account existence", async () => {
  const { server, store, baseUrl } = await startTestServer();
  try {
    const cookie = await stateCookie(baseUrl);
    const headers = authHeaders(cookie, baseUrl, "127.0.0.11");
    const loginWith = (requestCookie, identifier, password) =>
      fetch(`${baseUrl}/api/auth/login`, {
        method: "POST",
        headers: authHeaders(requestCookie, baseUrl, "127.0.0.11"),
        body: JSON.stringify({ identifier, password }),
      });

    const known = "test"; // seeded account; password is "test"
    const unknown = "no-such-user@example.test";

    // Malformed credentials are rejected without counting toward lockout.
    const malformed = await loginWith(cookie, known, "");
    assert.equal(malformed.status, 400);

    // Before lockout, known and unknown accounts share the same 401 shape:
    // no account-enumeration leakage.
    const wrongKnown = await loginWith(cookie, known, "wrong-password");
    const wrongUnknown = await loginWith(cookie, unknown, "wrong-password");
    assert.equal(wrongKnown.status, 401);
    assert.equal(wrongUnknown.status, 401);
    assert.deepEqual(
      await wrongKnown.json(),
      await wrongUnknown.json(),
    );

    // Failures accumulate per identifier; the fifth failure locks the
    // account and returns 429 with retry metadata.
    let response;
    for (let i = 0; i < 2; i += 1) {
      response = await loginWith(cookie, known, "wrong-password");
      assert.equal(response.status, 401);
    }
    response = await loginWith(cookie, known, "wrong-password"); // 4th
    assert.equal(response.status, 401);
    response = await loginWith(cookie, known, "wrong-password"); // 5th
    assert.equal(response.status, 429);
    const locked = await response.json();
    assert.equal(locked.code, "account_locked");
    assert.equal(locked.attempts, 5);
    assert.ok(Number.isFinite(locked.retryAfterSeconds));
    assert.ok(locked.retryAfterSeconds > 0);
    assert.ok(locked.lockedUntil);
    assert.ok(new Date(locked.lockedUntil) > new Date());
    assert.equal(
      response.headers.get("retry-after"),
      String(locked.retryAfterSeconds),
      "Retry-After header should match retryAfterSeconds",
    );

    // The account stays locked, even when the correct password is supplied.
    const correctWhileLocked = await loginWith(cookie, known, "test");
    assert.equal(correctWhileLocked.status, 429);
    const stillLocked = await correctWhileLocked.json();
    assert.equal(stillLocked.code, "account_locked");

    // An unknown identifier with five failures receives the identical
    // lockout shape, so failures cannot be used to enumerate accounts.
    for (let i = 0; i < 3; i += 1) {
      response = await loginWith(cookie, unknown, "wrong-password");
      assert.equal(response.status, 401);
    }
    response = await loginWith(cookie, unknown, "wrong-password"); // 5th
    assert.equal(response.status, 429);
    const unknownLocked = await response.json();
    assert.equal(unknownLocked.code, "account_locked");
    assert.equal(unknownLocked.attempts, 5);
    assert.ok(unknownLocked.retryAfterSeconds > 0);

    // Successful login clears the per-account failure counter for a fresh
    // account: four wrong passwords (401 each), then success (200), then one
    // more wrong password is a plain 401 rather than a lockout.
    const register = await fetch(`${baseUrl}/api/auth/register`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        email: "reset-user@example.test",
        password: "reset-password-123",
        displayName: "Reset User",
        leaderboardOptIn: false,
      }),
    });
    assert.equal(register.status, 201);

    const resetCookie = await stateCookie(baseUrl);
    for (let i = 0; i < 4; i += 1) {
      response = await loginWith(
        resetCookie,
        "reset-user@example.test",
        "wrong-password",
      );
      assert.equal(response.status, 401);
    }
    const cleared = await loginWith(
      resetCookie,
      "reset-user@example.test",
      "reset-password-123",
    );
    assert.equal(cleared.status, 200);
    const afterClear = await loginWith(
      resetCookie,
      "reset-user@example.test",
      "wrong-password",
    );
    assert.equal(afterClear.status, 401);
    const afterClearBody = await afterClear.json();
    assert.equal(afterClearBody.error, "Invalid username/email or password.");
  } finally {
    server.close();
    store.close();
  }
});

test("SQLite store health and diagnostics invariants", () => {
  const database = new Database(":memory:");
  const store = createSessionStore(database);
  try {
    const health = store.databaseHealth();
    assert.equal(health.ok, true);
    assert.equal(health.integrity, "ok");
    assert.equal(health.foreignKeysEnabled, true);
    assert.equal(health.foreignKeyViolations, 0);
    assert.equal(health.malformedState, 0);
    assert.ok(
      health.journalMode === "wal" || health.journalMode === "memory",
    );

    const diagnostics = store.getHealthDiagnostics();
    assert.equal(diagnostics.driver, "sqlite");
    assert.equal(diagnostics.ok, true);
    assert.equal(diagnostics.connectivity, true);
    assert.ok(Number.isFinite(diagnostics.responseTimeMs));
    assert.equal(diagnostics.foreignKeys, true);
    assert.equal(diagnostics.malformedSessions, 0);
  } finally {
    store.close();
  }
});

test("/api/health returns sqlite readiness without leaking full diagnostics", async () => {
  const { server, store, baseUrl } = await startTestServer();
  try {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, "ok");
    assert.equal(body.driver, "sqlite");
    assert.ok(body.timestamp);
    assert.deepEqual(Object.keys(body).sort(), ["driver", "status", "timestamp"]);
  } finally {
    server.close();
    store.close();
  }
});
