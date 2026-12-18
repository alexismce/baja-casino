import test from "node:test";
import assert from "node:assert/strict";
import Database from "better-sqlite3";
import { createSessionStore } from "../src/session-store.js";

test("SQLite store getHealthDiagnostics returns healthy diagnostics", () => {
  const database = new Database(":memory:");
  const store = createSessionStore(database);
  try {
    const diagnostics = store.getHealthDiagnostics();
    assert.equal(diagnostics.driver, "sqlite");
    assert.equal(diagnostics.connectivity, true);
    assert.ok(diagnostics.responseTimeMs >= 0);
    assert.equal(diagnostics.integrity, true);
    assert.equal(diagnostics.foreignKeys, true);
    assert.equal(diagnostics.malformedSessions, 0);
    assert.equal(diagnostics.ok, true);
  } finally {
    store.close();
  }
});

test("SQLite store databaseHealth and getHealthDiagnostics agree", () => {
  const database = new Database(":memory:");
  const store = createSessionStore(database);
  try {
    const health = store.databaseHealth();
    const diagnostics = store.getHealthDiagnostics();
    assert.equal(health.ok, diagnostics.ok);
    assert.equal(health.integrity, "ok");
    assert.equal(diagnostics.integrity, true);
    assert.equal(health.foreignKeysEnabled, true);
    assert.equal(diagnostics.foreignKeys, true);
  } finally {
    store.close();
  }
});

test("SQLite store getHealthDiagnostics reports journal_mode WAL or memory", () => {
  const database = new Database(":memory:");
  const store = createSessionStore(database);
  try {
    const health = store.databaseHealth();
    assert.ok(health.journalMode === "wal" || health.journalMode === "memory");
    assert.equal(health.foreignKeysEnabled, true);
  } finally {
    store.close();
  }
});

test("createSessionStore falls back cleanly to SQLite when DATABASE_URL targets unreachable postgres.railway.internal", async () => {
  const { mkdtempSync, rmSync } = await import("node:fs");
  const os = await import("node:os");
  const path = await import("node:path");
  const tmpDir = mkdtempSync(path.join(os.tmpdir(), "baja-pg-fallback-"));
  const origDbUrl = process.env.DATABASE_URL;
  const origDbPath = process.env.DATABASE_PATH;
  const origAppletId = process.env.APPLET_ID;

  try {
    process.env.DATABASE_URL = "postgresql://postgres:secret@postgres.railway.internal:5432/railway";

    // Case 1: AI Studio preview environment (APPLET_ID set)
    process.env.APPLET_ID = "preview-applet-id";
    process.env.DATABASE_PATH = path.join(tmpDir, "preview.db");
    const previewStore = createSessionStore();
    try {
      const health = await previewStore.databaseHealth();
      const diagnostics = await previewStore.getHealthDiagnostics();
      assert.equal(health.ok, true);
      assert.equal(diagnostics.driver, "sqlite");
      const created = await previewStore.create("sess-preview-1", 1000, Date.now());
      assert.equal(created.balance, 1000);
      const loaded = await previewStore.get("sess-preview-1");
      assert.equal(loaded.balance, 1000);
    } finally {
      await previewStore.close();
    }

    // Case 2: Unreachable private Railway DNS outside AI Studio (APPLET_ID unset)
    delete process.env.APPLET_ID;
    process.env.DATABASE_PATH = path.join(tmpDir, "local-fallback.db");
    const fallbackStore = createSessionStore();
    try {
      const health = await fallbackStore.databaseHealth();
      const diagnostics = await fallbackStore.getHealthDiagnostics();
      assert.equal(health.ok, true);
      assert.equal(diagnostics.driver, "sqlite");
      const created = await fallbackStore.create("sess-fallback-1", 1000, Date.now());
      assert.equal(created.balance, 1000);
      const loaded = await fallbackStore.get("sess-fallback-1");
      assert.equal(loaded.balance, 1000);
    } finally {
      await fallbackStore.close();
    }
  } finally {
    if (origDbUrl === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = origDbUrl;
    if (origDbPath === undefined) delete process.env.DATABASE_PATH;
    else process.env.DATABASE_PATH = origDbPath;
    if (origAppletId === undefined) delete process.env.APPLET_ID;
    else process.env.APPLET_ID = origAppletId;
    rmSync(tmpDir, { recursive: true, force: true });
  }
});