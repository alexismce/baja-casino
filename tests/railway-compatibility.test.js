import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createServer } from "node:http";
import Database from "better-sqlite3";
import { createApp } from "../src/app.js";
import {
  createSessionStore,
  isPrivateRailwayDatabaseUrl,
  POSTGRES_BOOTSTRAP_SQL,
  resolvePostgresSsl,
} from "../src/session-store.js";

test("resolvePostgresSsl disables TLS on Railway internal network unless sslmode requires it", () => {
  const internalUrl =
    "postgresql://postgres:secret@postgres.railway.internal:5432/railway";
  assert.equal(isPrivateRailwayDatabaseUrl(internalUrl), true);
  assert.equal(resolvePostgresSsl(internalUrl, "production"), false);
  assert.equal(resolvePostgresSsl(internalUrl, "development"), false);

  assert.deepEqual(
    resolvePostgresSsl(`${internalUrl}?sslmode=require`, "production"),
    { rejectUnauthorized: false },
  );
  assert.deepEqual(
    resolvePostgresSsl(`${internalUrl}?sslmode=verify-full`, "production"),
    { rejectUnauthorized: true },
  );
  assert.equal(
    resolvePostgresSsl(`${internalUrl}?sslmode=disable`, "production"),
    false,
  );
});

test("resolvePostgresSsl enables TLS for public Railway proxy in production and disables for localhost", () => {
  const publicUrl =
    "postgresql://postgres:secret@monorail.proxy.rlwy.net:41234/railway";
  assert.equal(isPrivateRailwayDatabaseUrl(publicUrl), false);
  assert.deepEqual(resolvePostgresSsl(publicUrl, "production"), {
    rejectUnauthorized: false,
  });
  assert.equal(resolvePostgresSsl(publicUrl, "development"), false);

  assert.equal(
    resolvePostgresSsl("postgres://postgres:pw@localhost:5432/baja", "production"),
    false,
  );
  assert.equal(
    resolvePostgresSsl("postgres://postgres:pw@127.0.0.1:5432/baja", "production"),
    false,
  );
});

test("PostgreSQL bootstrap SQL and migration 001 include dice_played and use BIGINT for timestamps and balances", () => {
  const migrationSql = fs.readFileSync(
    path.join(process.cwd(), "migrations/001_financial_and_core.sql"),
    "utf8",
  );

  for (const [label, sql] of [
    ["POSTGRES_BOOTSTRAP_SQL", POSTGRES_BOOTSTRAP_SQL],
    ["migrations/001_financial_and_core.sql", migrationSql],
  ]) {
    assert.match(sql, /\bdice_played\s+INTEGER\b/i, `${label} missing dice_played`);
    assert.match(sql, /\bCREATE TABLE IF NOT EXISTS user_achievements\b/i, `${label} missing user_achievements`);
    assert.doesNotMatch(
      sql,
      /\b(?:created_at|unlocked_at)\s+INTEGER\b/i,
      `${label} must use BIGINT (not 32-bit INTEGER) for ms timestamps`,
    );
    assert.doesNotMatch(
      sql,
      /\b(?:balance|best_balance|balance_before|balance_after|money_cents)\s+INTEGER\b/i,
      `${label} must use BIGINT for balances and money_cents`,
    );
  }

  assert.match(
    POSTGRES_BOOTSTRAP_SQL,
    /ALTER TABLE accounts ADD COLUMN IF NOT EXISTS dice_played/i,
  );
  assert.match(
    POSTGRES_BOOTSTRAP_SQL,
    /ALTER TABLE wallet_ledger ALTER COLUMN created_at TYPE BIGINT/i,
  );
});

test("pgStore quotes all camelCase SQL aliases, awaits persist in update(), and reads account game state", () => {
  const storeSource = fs.readFileSync(
    path.join(process.cwd(), "src/session-store.js"),
    "utf8",
  );
  const pgSection = storeSource.slice(
    storeSource.indexOf("function createPostgresSessionStore"),
  );

  const unquotedCamelAliases = [
    ...pgSection.matchAll(/\bAS\s+([a-z][a-z0-9]*[A-Z][A-Za-z0-9]*)\b/g),
  ];
  assert.deepEqual(
    unquotedCamelAliases.map((m) => m[0]),
    [],
    "Every camelCase column alias in pgStore must be double-quoted for PostgreSQL",
  );

  assert.doesNotMatch(
    pgSection,
    /return this\.persist\(session,\s*changes\)\.session/,
    "pgStore.update() must await this.persist()",
  );
  assert.match(
    pgSection,
    /row\.user_id \? row\.user_blackjack_state : row\.session_blackjack_state/,
  );
  assert.match(
    pgSection,
    /row\.user_id \? row\.user_poker_state : row\.session_poker_state/,
  );
});

test("Railway config aligns with Railpack V3, Runtime V2, us-west2 region, and Node >= 22", () => {
  const railway = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), "railway.json"), "utf8"),
  );
  const pkg = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), "package.json"), "utf8"),
  );

  assert.equal(railway.build.builder, "RAILPACK");
  assert.equal(railway.build.buildEnvironment, "V3");
  assert.equal(railway.build.buildCommand, "npm run build");
  assert.ok(railway.build.watchPatterns.includes("migrations/**"));
  assert.equal(railway.deploy.runtime, "V2");
  assert.equal(railway.deploy.healthcheckPath, "/api/health");
  assert.equal(railway.deploy.multiRegionConfig["us-west2"].numReplicas, 1);
  assert.equal(pkg.scripts.start, "node server.js");
  assert.equal(pkg.engines.node, ">=22");
});

test("Simulated wallet endpoints enforce ENABLE_DEMO_WALLET gate in NODE_ENV=production", async () => {
  const origNodeEnv = process.env.NODE_ENV;
  const origDemoWallet = process.env.ENABLE_DEMO_WALLET;
  const store = createSessionStore(new Database(":memory:"));
  const server = createServer(createApp(store));
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  try {
    process.env.NODE_ENV = "production";
    process.env.ENABLE_DEMO_WALLET = "false";

    const deniedDemo = await fetch(`${baseUrl}/api/demo-wallet`);
    assert.equal(deniedDemo.status, 403);

    const deniedTransfer = await fetch(`${baseUrl}/api/wallet/transfer`, {
      method: "POST",
      headers: {
        Origin: baseUrl,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        kind: "deposit",
        methodType: "card",
        amount: 100,
        requestId: "prod-gate-1",
      }),
    });
    assert.equal(deniedTransfer.status, 403);

    process.env.ENABLE_DEMO_WALLET = "true";
    const unauthDemo = await fetch(`${baseUrl}/api/demo-wallet`);
    assert.equal(unauthDemo.status, 401);
  } finally {
    if (origNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = origNodeEnv;
    if (origDemoWallet === undefined) delete process.env.ENABLE_DEMO_WALLET;
    else process.env.ENABLE_DEMO_WALLET = origDemoWallet;
    server.close();
    store.close();
  }
});
