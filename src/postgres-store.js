import pg from "pg";

const { Pool } = pg;

export const DEFAULT_JACKPOT_SEEDS = Object.freeze({
  mini: { tier: "mini", seedAmount: 542.8, contributionRate: 0.015 },
  minor: { tier: "minor", seedAmount: 1850.5, contributionRate: 0.025 },
  major: { tier: "major", seedAmount: 12480.0, contributionRate: 0.035 },
  grand: { tier: "grand", seedAmount: 1250777.0, contributionRate: 0.05 },
});

export function resolvePostgresSsl(connectionString) {
  const url = String(connectionString || "").trim();
  const isInternalPg =
    url.includes(".railway.internal") ||
    url.includes("localhost") ||
    url.includes("127.0.0.1");
  if (process.env.PGSSLMODE === "disable" || isInternalPg) {
    return false;
  }
  return { rejectUnauthorized: false };
}

export function formatPlayerAlias(playerId) {
  const clean = String(playerId || "guest").replace(/[^a-zA-Z0-9_-]/g, "");
  if (clean.length <= 4) return `${clean || "Guest"}***`;
  return `${clean.slice(0, 4)}***${clean.slice(-2)}`;
}

export function createPostgresStore(connectionString = process.env.DATABASE_URL) {
  const url = String(connectionString || "").trim();
  if (!url) return null;

  const pool = new Pool({
    connectionString: url,
    ssl: resolvePostgresSsl(url),
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 8000,
  });

  pool.on("error", (err) => {
    console.error("Unexpected PostgreSQL idle client error:", err);
  });

  let initialized = false;

  async function init() {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS player_wallets (
        player_id TEXT PRIMARY KEY,
        balance BIGINT NOT NULL DEFAULT 1000 CHECK (balance >= 0),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS spin_ledger (
        request_id TEXT PRIMARY KEY,
        player_id TEXT NOT NULL REFERENCES player_wallets(player_id),
        cabinet_id TEXT NOT NULL,
        total_bet BIGINT NOT NULL,
        payout BIGINT NOT NULL,
        grid_json JSONB NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS progressive_jackpots (
        tier TEXT PRIMARY KEY,
        seed_amount NUMERIC(14, 2) NOT NULL,
        current_amount NUMERIC(14, 2) NOT NULL,
        contribution_rate NUMERIC(6, 4) NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      INSERT INTO progressive_jackpots (tier, seed_amount, current_amount, contribution_rate)
      VALUES
        ('mini', 542.80, 542.80, 0.0150),
        ('minor', 1850.50, 1850.50, 0.0250),
        ('major', 12480.00, 12480.00, 0.0350),
        ('grand', 1250777.00, 1250777.00, 0.0500)
      ON CONFLICT (tier) DO NOTHING;

      CREATE TABLE IF NOT EXISTS recent_winners (
        id BIGSERIAL PRIMARY KEY,
        player_alias TEXT NOT NULL,
        cabinet_id TEXT NOT NULL,
        payout BIGINT NOT NULL,
        multiplier NUMERIC(10, 2) NOT NULL DEFAULT 1.00,
        jackpot_tier TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_recent_winners_created_at
        ON recent_winners (created_at DESC);

      CREATE TABLE IF NOT EXISTS operator_config (
        key TEXT PRIMARY KEY,
        value_json JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS casino_state_snapshot (
        key TEXT PRIMARY KEY,
        payload_json JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);
    initialized = true;
  }

  async function ping() {
    const start = Date.now();
    await pool.query("SELECT 1");
    return {
      ok: true,
      backend: "postgres",
      initialized,
      latencyMs: Date.now() - start,
    };
  }

  async function getJackpots() {
    const res = await pool.query(
      "SELECT tier, current_amount, updated_at FROM progressive_jackpots ORDER BY current_amount ASC",
    );
    const jackpots = {};
    for (const row of res.rows) {
      jackpots[row.tier] = {
        tier: row.tier,
        amount: Number(row.current_amount),
        updatedAt: row.updated_at,
      };
    }
    return jackpots;
  }

  async function contributeJackpots(totalBet) {
    const wager = Number(totalBet);
    if (!Number.isFinite(wager) || wager <= 0) {
      const current = await getJackpots();
      return Object.fromEntries(Object.entries(current).map(([k, v]) => [k, v.amount]));
    }
    const res = await pool.query(
      `UPDATE progressive_jackpots
       SET current_amount = ROUND(current_amount + ($1::numeric * contribution_rate), 2),
           updated_at = NOW()
       RETURNING tier, current_amount`,
      [wager],
    );
    const jackpots = {};
    for (const row of res.rows) {
      jackpots[row.tier] = Number(row.current_amount);
    }
    return jackpots;
  }

  async function listWinners(limit = 15) {
    const safeLimit = Number.isInteger(Number(limit))
      ? Math.max(1, Math.min(50, Number(limit)))
      : 15;
    const res = await pool.query(
      `SELECT id, player_alias, cabinet_id, payout, multiplier, jackpot_tier, created_at
       FROM recent_winners
       ORDER BY created_at DESC
       LIMIT $1`,
      [safeLimit],
    );
    return res.rows.map((row) => ({
      id: Number(row.id),
      playerAlias: row.player_alias,
      cabinetId: row.cabinet_id,
      payout: Number(row.payout),
      multiplier: Number(row.multiplier),
      jackpotTier: row.jackpot_tier,
      createdAt: row.created_at,
    }));
  }

  async function recordWinner({ playerAlias, cabinetId, payout, multiplier = 1, jackpotTier = null }) {
    await pool.query(
      `INSERT INTO recent_winners (player_alias, cabinet_id, payout, multiplier, jackpot_tier)
       VALUES ($1, $2, $3, $4, $5)`,
      [
        String(playerAlias || "Guest***").slice(0, 48),
        String(cabinetId || "slots").slice(0, 64),
        Math.max(0, Math.round(Number(payout) || 0)),
        Number(multiplier) || 1,
        jackpotTier ? String(jackpotTier).slice(0, 24) : null,
      ],
    );
  }

  async function syncSlotSpin({
    requestId,
    playerId,
    balance,
    cabinetId,
    totalBet,
    payout,
    grid,
    playerAlias,
    jackpotTier = null,
  }) {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await client.query(
        `INSERT INTO player_wallets (player_id, balance, updated_at)
         VALUES ($1, $2, NOW())
         ON CONFLICT (player_id) DO UPDATE
           SET balance = EXCLUDED.balance, updated_at = NOW()`,
        [String(playerId).slice(0, 64), Math.max(0, Math.round(Number(balance) || 0))],
      );
      if (requestId) {
        await client.query(
          `INSERT INTO spin_ledger (request_id, player_id, cabinet_id, total_bet, payout, grid_json)
           VALUES ($1, $2, $3, $4, $5, $6::jsonb)
           ON CONFLICT (request_id) DO NOTHING`,
          [
            String(requestId).slice(0, 128),
            String(playerId).slice(0, 64),
            String(cabinetId || "slots").slice(0, 64),
            Math.max(0, Math.round(Number(totalBet) || 0)),
            Math.max(0, Math.round(Number(payout) || 0)),
            JSON.stringify(grid || []),
          ],
        );
      }
      if (totalBet > 0) {
        await client.query(
          `UPDATE progressive_jackpots
           SET current_amount = ROUND(current_amount + ($1::numeric * contribution_rate), 2),
               updated_at = NOW()`,
          [Number(totalBet)],
        );
      }
      if (payout >= Math.max(1, totalBet) * 2) {
        const mult = totalBet > 0 ? Number((payout / totalBet).toFixed(2)) : Number(payout);
        await client.query(
          `INSERT INTO recent_winners (player_alias, cabinet_id, payout, multiplier, jackpot_tier)
           VALUES ($1, $2, $3, $4, $5)`,
          [
            String(playerAlias || formatPlayerAlias(playerId)).slice(0, 48),
            String(cabinetId || "slots").slice(0, 64),
            Math.max(0, Math.round(Number(payout) || 0)),
            mult,
            jackpotTier ? String(jackpotTier).slice(0, 24) : null,
          ],
        );
      }
      await client.query("COMMIT");
    } catch (err) {
      try {
        await client.query("ROLLBACK");
      } catch {
        // ignore rollback error
      }
      throw err;
    } finally {
      client.release();
    }
  }

  async function saveOperatorEntry(key, value) {
    await pool.query(
      `INSERT INTO operator_config (key, value_json, updated_at)
       VALUES ($1, $2::jsonb, NOW())
       ON CONFLICT (key) DO UPDATE
         SET value_json = EXCLUDED.value_json, updated_at = NOW()`,
      [String(key), JSON.stringify(value ?? null)],
    );
  }

  async function loadOperatorEntries() {
    const res = await pool.query("SELECT key, value_json FROM operator_config");
    const entries = {};
    for (const row of res.rows) {
      entries[row.key] = row.value_json;
    }
    return entries;
  }

  async function saveSnapshot(key, payload) {
    await pool.query(
      `INSERT INTO casino_state_snapshot (key, payload_json, updated_at)
       VALUES ($1, $2::jsonb, NOW())
       ON CONFLICT (key) DO UPDATE
         SET payload_json = EXCLUDED.payload_json, updated_at = NOW()`,
      [String(key), JSON.stringify(payload ?? {})],
    );
  }

  async function loadSnapshot(key) {
    const res = await pool.query(
      "SELECT payload_json FROM casino_state_snapshot WHERE key = $1",
      [String(key)],
    );
    return res.rows[0]?.payload_json ?? null;
  }

  async function close() {
    await pool.end();
  }

  return {
    pool,
    init,
    ping,
    getJackpots,
    contributeJackpots,
    listWinners,
    recordWinner,
    syncSlotSpin,
    saveOperatorEntry,
    loadOperatorEntries,
    saveSnapshot,
    loadSnapshot,
    close,
  };
}

export const postgresStore = createPostgresStore();
