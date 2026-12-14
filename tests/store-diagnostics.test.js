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