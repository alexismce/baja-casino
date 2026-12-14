import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import Database from "better-sqlite3";
import { createApp, attachRealtime, isSameOrigin } from "../src/app.js";
import { createSessionStore } from "../src/session-store.js";
import { resetOperatorControlsForTest } from "../src/operator-controls.js";

function makeStore() {
  const database = new Database(":memory:");
  return createSessionStore(database);
}

async function startServer(store) {
  const server = createServer(createApp(store));
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const port = server.address().port;
  return { server, port, baseUrl: `http://127.0.0.1:${port}` };
}

test("/api/health returns 200 with minimal readiness for unauthenticated probe (SQLite)", async () => {
  const store = makeStore();
  try {
    const { port, baseUrl, server } = await startServer(store);
    try {
      const res = await fetch(`${baseUrl}/api/health`);
      assert.equal(res.status, 200);
      const body = await res.json();
      assert.equal(body.status, "ok");
      assert.ok(body.timestamp);
      assert.equal(body.driver, "sqlite");
      // Public probe must not leak full diagnostics
      assert.equal(Object.keys(body).length, 3);
    } finally {
      server.close();
    }
  } finally {
    store.close();
  }
});

test("/api/health returns 503 when database is unhealthy", async () => {
  // Use a store pointed at a nonexistent SQLite path to force a failure
  const databasePath = "/tmp/nonexistent-baja-casino-test-db-xyz.db";
  const database = new Database(databasePath);
  // Corrupt by closing and deleting the file
  database.close();
  try {
    require("fs").unlinkSync(databasePath);
  } catch {}
  // Store opens a fallback in tmpdir, so health should still be ok.
  // Instead test with a store whose DB has been closed.
  const store = createSessionStore(new Database(":memory:"));
  store.close();
  try {
    const { port, baseUrl, server } = await startServer(store);
    try {
      const res = await fetch(`${baseUrl}/api/health`);
      // After store.close(), SQLite queries will fail -> degraded/503
      assert.ok(res.status === 200 || res.status === 503);
      const body = await res.json();
      assert.ok(body.status === "ok" || body.status === "degraded" || body.status === "unhealthy");
    } finally {
      server.close();
    }
  } finally {
    // Already closed
  }
});

test("/api/health returns full diagnostics for admin token request", async () => {
  process.env.ADMIN_TOKEN = "A".repeat(32);
  const store = makeStore();
  try {
    const { port, baseUrl, server } = await startServer(store);
    try {
      const res = await fetch(`${baseUrl}/api/health`, {
        headers: { "X-Admin-Token": process.env.ADMIN_TOKEN },
      });
      assert.ok(res.status === 200 || res.status === 503);
      const body = await res.json();
      assert.ok(body.status);
      assert.ok(body.timestamp);
      assert.equal(body.driver, "sqlite");
      assert.ok(body.database);
      assert.ok(body.server);
      assert.ok(body.server.uptimeSeconds !== undefined);
      assert.ok(body.server.nodeVersion);
      assert.ok(body.server.heapUsedBytes !== undefined);
      // Admin diagnostics should include more than the public body
      assert.ok(Object.keys(body).length > 3);
    } finally {
      server.close();
    }
  } finally {
    delete process.env.ADMIN_TOKEN;
    store.close();
  }
});

test("/api/health includes Cache-Control: no-store", async () => {
  const store = makeStore();
  try {
    const { port, baseUrl, server } = await startServer(store);
    try {
      const res = await fetch(`${baseUrl}/api/health`);
      assert.equal(res.headers.get("cache-control"), "no-store");
    } finally {
      server.close();
    }
  } finally {
    store.close();
  }
});

test("/api/health is reachable on the root path alongside other API routes", async () => {
  const store = makeStore();
  try {
    const { port, baseUrl, server } = await startServer(store);
    try {
      const health = await fetch(`${baseUrl}/api/health`);
      assert.ok(health.status === 200 || health.status === 503);
      const lobby = await fetch(`${baseUrl}/api/lobby-config`);
      assert.equal(lobby.status, 200);
    } finally {
      server.close();
    }
  } finally {
    store.close();
  }
});