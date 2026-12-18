import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createServer, request as httpRequest } from "node:http";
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
    assert.match(sql, /\bCREATE TABLE IF NOT EXISTS operator_config\b/i, `${label} missing operator_config`);
    assert.match(sql, /\bCREATE TABLE IF NOT EXISTS operator_deals\b/i, `${label} missing operator_deals`);
    assert.match(sql, /\bCREATE TABLE IF NOT EXISTS support_tickets\b/i, `${label} missing support_tickets`);
    assert.match(
      sql,
      /preferred_currency\s+TEXT\s+CHECK\s*\(\s*preferred_currency\s+IN\s*\(\s*'USD'\s*,\s*'MXN'\s*,\s*'credits'\s*\)\s*\)/i,
      `${label} must allow 'credits' in preferred_currency constraint`,
    );
    assert.doesNotMatch(
      sql,
      /\b(?:created_at|updated_at|unlocked_at)\s+INTEGER\b/i,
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
  assert.match(
    pgSection,
    /isSlotGameId\(gameResult\?\.game\)/,
    "pgStore.persist() must use isSlotGameId() for slots_played tracking",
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

test("lounge-vault-777 increments slots stats, /api/tickets accepts >1024-byte payloads, and security/edge route checks behave cleanly", async () => {
  const origNodeEnv = process.env.NODE_ENV;
  const store = createSessionStore(new Database(":memory:"));
  const server = createServer(createApp(store));
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  try {
    // 1. Register user and spin lounge-vault-777; verify slots counter increments
    const stateRes = await fetch(`${baseUrl}/api/state`);
    let cookie = stateRes.headers.get("set-cookie").split(";")[0];

    const regRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: "POST",
      headers: { Cookie: cookie, Origin: baseUrl, "Content-Type": "application/json" },
      body: JSON.stringify({
        email: `vault-${Date.now()}@example.test`,
        password: "StrongPassword123!",
        displayName: "VaultTester",
      }),
    });
    assert.equal(regRes.status, 201);
    cookie = regRes.headers.get("set-cookie").split(";")[0];

    const spinRes = await fetch(`${baseUrl}/api/play`, {
      method: "POST",
      headers: { Cookie: cookie, Origin: baseUrl, "Content-Type": "application/json" },
      body: JSON.stringify({ game: "lounge-vault-777", bet: 1, requestId: "lv-stat-1" }),
    });
    assert.equal(spinRes.status, 200);

    const acctRes = await fetch(`${baseUrl}/api/account`, { headers: { Cookie: cookie } });
    const acctData = await acctRes.json();
    assert.equal(acctData.account.games.slots, 1);

    // 2. Large UTF-8 support ticket (~1.5 KB) succeeds (201) while oversized /api/play still fails (413)
    const ticketRes = await fetch(`${baseUrl}/api/tickets`, {
      method: "POST",
      headers: { Origin: baseUrl, "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "player@example.com",
        subject: "Detailed support inquiry with UTF-8 €",
        message: "Detalle ".repeat(140),
      }),
    });
    assert.equal(ticketRes.status, 201);

    const oversizedPlay = await fetch(`${baseUrl}/api/play`, {
      method: "POST",
      headers: { Cookie: cookie, Origin: baseUrl, "Content-Type": "application/json" },
      body: JSON.stringify({ game: "coin", bet: 1, choice: "heads", extra: "x".repeat(1100) }),
    });
    assert.equal(oversizedPlay.status, 413);

    // 3. Scratch Paste_* and .pdf files under /assets/aistudio are blocked (404) while image assets work (200)
    const blockedPaste = await fetch(`${baseUrl}/assets/aistudio/Paste_December_14__2026_-_9_55AM_c537f96e`);
    assert.equal(blockedPaste.status, 404);
    const blockedPdf = await fetch(`${baseUrl}/assets/aistudio/Slot_Game_Visual_and_Layout_Improvements_525cf4cd.pdf`);
    assert.equal(blockedPdf.status, 404);
    const allowedImg = await fetch(`${baseUrl}/assets/aistudio/Gemini_Generated_Image_itgjwkitgjwkitgj_9ac59fe8.jpeg`);
    assert.equal(allowedImg.status, 200);

    // 4. /architecture redirects cleanly to /admin
    const archRedirect = await fetch(`${baseUrl}/architecture`, { redirect: "manual" });
    assert.equal(archRedirect.status, 302);
    assert.equal(archRedirect.headers.get("location"), "/admin");

    // 5. Malformed Host header returns 400 rather than crashing with 500
    const badHostStatus = await new Promise((resolve, reject) => {
      const req = httpRequest(
        { host: "127.0.0.1", port: server.address().port, path: "/api/health", headers: { Host: "bad host:invalid" } },
        (res) => {
          res.resume();
          resolve(res.statusCode);
        },
      );
      req.on("error", reject);
      req.end();
    });
    assert.equal(badHostStatus, 400);

    // 6. demoAccountsEnabled reflects NODE_ENV=production
    process.env.NODE_ENV = "production";
    const prodLobby = await (await fetch(`${baseUrl}/api/lobby-config`)).json();
    assert.equal(prodLobby.demoAccountsEnabled, false);
  } finally {
    if (origNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = origNodeEnv;
    server.close();
    store.close();
  }
});
