import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";
import { Pool } from "pg";
import { isDemoAccountsDisabled } from "./config.js";
import { isSlotGameId } from "./rng/slots.js";

const defaultDatabasePath = fileURLToPath(new URL("../data/casino.db", import.meta.url));

function openDatabase() {
  const databasePath = path.resolve(process.env.DATABASE_PATH ?? defaultDatabasePath);
  try {
    mkdirSync(path.dirname(databasePath), { recursive: true });
    return new Database(databasePath);
  } catch (error) {
    if (process.env.DATABASE_PATH) throw error;
    const fallbackPath = path.join(os.tmpdir(), "lucky-lounge", "casino.db");
    mkdirSync(path.dirname(fallbackPath), { recursive: true });
    return new Database(fallbackPath);
  }
}

function createSqliteStore(database = openDatabase()) {
  database.pragma("journal_mode = WAL");
  database.pragma("busy_timeout = 5000");
  database.pragma("foreign_keys = ON");
  database.exec(`
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      balance INTEGER NOT NULL CHECK (balance >= 0),
      created_at INTEGER NOT NULL,
      blackjack_state TEXT
    )
  `);
  const sessionColumns = new Set(database.pragma("table_info(sessions)").map((column) => column.name));
  if (!sessionColumns.has("user_id")) {
    database.exec("ALTER TABLE sessions ADD COLUMN user_id TEXT REFERENCES users(id)");
  }
  if (!sessionColumns.has("poker_state")) database.exec("ALTER TABLE sessions ADD COLUMN poker_state TEXT");
  database.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      password_salt TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      display_name TEXT NOT NULL UNIQUE,
      balance INTEGER NOT NULL CHECK (balance >= 0),
      best_balance INTEGER NOT NULL DEFAULT 1000,
      games_played INTEGER NOT NULL DEFAULT 0,
      wins INTEGER NOT NULL DEFAULT 0,
      slots_played INTEGER NOT NULL DEFAULT 0,
      blackjack_played INTEGER NOT NULL DEFAULT 0,
      roulette_played INTEGER NOT NULL DEFAULT 0,
      coin_played INTEGER NOT NULL DEFAULT 0,
      dice_played INTEGER NOT NULL DEFAULT 0,
      blackjack_state TEXT,
      poker_played INTEGER NOT NULL DEFAULT 0,
      poker_state TEXT,
      leaderboard_opt_in INTEGER NOT NULL DEFAULT 0 CHECK (leaderboard_opt_in IN (0, 1)),
      last_daily_reward_day TEXT,
      created_at INTEGER NOT NULL
    )
  `);
  const userColumns = new Set(database.pragma("table_info(users)").map((column) => column.name));
  if (!userColumns.has("poker_played")) database.exec("ALTER TABLE users ADD COLUMN poker_played INTEGER NOT NULL DEFAULT 0");
  if (!userColumns.has("dice_played")) database.exec("ALTER TABLE users ADD COLUMN dice_played INTEGER NOT NULL DEFAULT 0");
  if (!userColumns.has("poker_state")) database.exec("ALTER TABLE users ADD COLUMN poker_state TEXT");
  if (!userColumns.has("baccarat_played")) database.exec("ALTER TABLE users ADD COLUMN baccarat_played INTEGER NOT NULL DEFAULT 0");
  if (!userColumns.has("craps_played")) database.exec("ALTER TABLE users ADD COLUMN craps_played INTEGER NOT NULL DEFAULT 0");
  if (!userColumns.has("threecard_played")) database.exec("ALTER TABLE users ADD COLUMN threecard_played INTEGER NOT NULL DEFAULT 0");
  if (!userColumns.has("country")) database.exec("ALTER TABLE users ADD COLUMN country TEXT NOT NULL DEFAULT 'US'");
  if (!userColumns.has("preferred_currency")) database.exec("ALTER TABLE users ADD COLUMN preferred_currency TEXT");
  if (!userColumns.has("username")) database.exec("ALTER TABLE users ADD COLUMN username TEXT");
  if (!userColumns.has("role")) database.exec("ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'user'");
  database.exec("CREATE UNIQUE INDEX IF NOT EXISTS users_username_nocase_idx ON users (LOWER(username)) WHERE username IS NOT NULL");
  database.exec("CREATE INDEX IF NOT EXISTS users_leaderboard_idx ON users (leaderboard_opt_in, best_balance DESC)");
  database.exec(`
    CREATE TABLE IF NOT EXISTS user_achievements (
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      achievement_id TEXT NOT NULL,
      unlocked_at INTEGER NOT NULL,
      PRIMARY KEY (user_id, achievement_id)
    )
  `);
  database.exec(`
    CREATE TABLE IF NOT EXISTS demo_wallet_transactions (
      id INTEGER PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id),
      request_id TEXT NOT NULL,
      kind TEXT NOT NULL CHECK (kind IN ('deposit', 'withdrawal')),
      method TEXT NOT NULL CHECK (method IN ('paypal', 'bank')),
      amount INTEGER NOT NULL CHECK (amount BETWEEN 1 AND 10000),
      balance_after INTEGER NOT NULL CHECK (balance_after >= 0),
      created_at INTEGER NOT NULL,
      UNIQUE (user_id, request_id)
    )
  `);
  database.exec(`
    CREATE TABLE IF NOT EXISTS game_receipts (
      id INTEGER PRIMARY KEY,
      scope_id TEXT NOT NULL,
      request_id TEXT NOT NULL,
      command_type TEXT NOT NULL,
      payload_hash TEXT NOT NULL,
      response_json TEXT NOT NULL CHECK (json_valid(response_json)),
      balance_after INTEGER NOT NULL CHECK (balance_after >= 0),
      created_at INTEGER NOT NULL,
      UNIQUE (scope_id, request_id)
    )
  `);
  database.exec("CREATE INDEX IF NOT EXISTS game_receipts_created_idx ON game_receipts (created_at)");
  database.exec(`
    CREATE TABLE IF NOT EXISTS slot_spins (
      id TEXT PRIMARY KEY,
      scope_id TEXT NOT NULL,
      game_id TEXT NOT NULL,
      bet INTEGER NOT NULL CHECK (bet >= 0),
      payout INTEGER NOT NULL CHECK (payout >= 0),
      balance_after INTEGER NOT NULL CHECK (balance_after >= 0),
      grid_json TEXT NOT NULL CHECK (json_valid(grid_json)),
      win_lines_json TEXT NOT NULL CHECK (json_valid(win_lines_json)),
      bonus_state_json TEXT,
      frozen_wilds_json TEXT,
      free_spins_left INTEGER NOT NULL DEFAULT 0 CHECK (free_spins_left >= 0),
      idempotency_key TEXT,
      created_at INTEGER NOT NULL
    )
  `);
  database.exec("CREATE INDEX IF NOT EXISTS slot_spins_scope_idx ON slot_spins (scope_id, created_at DESC)");
  database.exec("CREATE INDEX IF NOT EXISTS slot_spins_idempotency_idx ON slot_spins (scope_id, idempotency_key) WHERE idempotency_key IS NOT NULL");
  database.exec(`
    CREATE TABLE IF NOT EXISTS slot_sessions (
      scope_id TEXT PRIMARY KEY,
      game_id TEXT,
      active_game_id TEXT,
      free_spins_left INTEGER NOT NULL DEFAULT 0 CHECK (free_spins_left >= 0),
      frozen_wilds_json TEXT,
      pending_win INTEGER NOT NULL DEFAULT 0 CHECK (pending_win >= 0),
      updated_at INTEGER NOT NULL
    )
  `);
  database.exec("CREATE INDEX IF NOT EXISTS slot_sessions_game_idx ON slot_sessions (active_game_id)");
  database.exec(`
    CREATE TABLE IF NOT EXISTS admin_credit_adjustments (
      id INTEGER PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id),
      amount INTEGER NOT NULL CHECK (amount BETWEEN 1 AND 100000),
      balance_before INTEGER NOT NULL CHECK (balance_before >= 0),
      balance_after INTEGER NOT NULL CHECK (balance_after >= 0),
      note TEXT,
      created_at INTEGER NOT NULL
    )
  `);
  database.exec(`
    CREATE TABLE IF NOT EXISTS wallet_payment_methods (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      type TEXT NOT NULL CHECK (type IN ('card', 'bank', 'paypal')),
      brand TEXT NOT NULL,
      label TEXT NOT NULL,
      holder_name TEXT NOT NULL,
      last4 TEXT NOT NULL,
      expiry TEXT,
      is_default INTEGER NOT NULL DEFAULT 0 CHECK (is_default IN (0, 1)),
      created_at INTEGER NOT NULL
    )
  `);
  database.exec("CREATE INDEX IF NOT EXISTS wallet_methods_user_idx ON wallet_payment_methods (user_id, is_default DESC, created_at DESC)");
  database.exec(`
    CREATE TABLE IF NOT EXISTS wallet_ledger (
      id INTEGER PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      request_id TEXT NOT NULL,
      reference_code TEXT NOT NULL,
      kind TEXT NOT NULL CHECK (kind IN ('deposit', 'withdrawal')),
      method_type TEXT NOT NULL CHECK (method_type IN ('card', 'bank', 'paypal')),
      method_label TEXT NOT NULL,
      amount INTEGER NOT NULL CHECK (amount BETWEEN 1 AND 10000),
      bonus_amount INTEGER NOT NULL DEFAULT 0 CHECK (bonus_amount >= 0),
      currency TEXT NOT NULL DEFAULT 'USD' CHECK (currency IN ('USD', 'MXN')),
      money_cents INTEGER NOT NULL,
      balance_after INTEGER NOT NULL CHECK (balance_after >= 0),
      status TEXT NOT NULL DEFAULT 'completed',
      created_at INTEGER NOT NULL,
      UNIQUE (user_id, request_id)
    )
  `);
  database.exec("CREATE INDEX IF NOT EXISTS wallet_ledger_user_idx ON wallet_ledger (user_id, id DESC)");

  const selectSession = database.prepare(`
    SELECT
      s.id,
      s.balance AS session_balance,
      s.created_at AS session_created_at,
      s.blackjack_state AS session_blackjack_state,
      s.poker_state AS session_poker_state,
      s.user_id,
      u.email,
      u.username,
      u.role,
      u.display_name,
      u.balance AS user_balance,
      u.best_balance,
      u.games_played,
      u.wins,
      u.slots_played,
      u.blackjack_played,
      u.roulette_played,
      u.coin_played,
      u.dice_played,
      u.blackjack_state AS user_blackjack_state,
      u.poker_played,
      u.baccarat_played,
      u.craps_played,
      u.threecard_played,
      u.poker_state AS user_poker_state,
      u.leaderboard_opt_in,
      u.last_daily_reward_day,
      u.country,
      u.preferred_currency
    FROM sessions s
    LEFT JOIN users u ON u.id = s.user_id
    WHERE s.id = ?
  `);
  const insertSession = database.prepare(`
    INSERT INTO sessions (id, balance, created_at, blackjack_state, user_id, poker_state)
    VALUES (?, ?, ?, NULL, NULL, NULL)
  `);
  const insertAccountSession = database.prepare(`
    INSERT INTO sessions (id, balance, created_at, blackjack_state, user_id, poker_state)
    VALUES (?, 0, ?, NULL, ?, NULL)
  `);
  const deleteSession = database.prepare("DELETE FROM sessions WHERE id = ?");
  const getUserByEmail = database.prepare(`
    SELECT id, email, username, role, password_salt, password_hash, country, preferred_currency
    FROM users
    WHERE LOWER(email) = LOWER(?)
  `);
  const getUserByIdentifier = database.prepare(`
    SELECT id, email, username, role, password_salt, password_hash, country, preferred_currency
    FROM users
    WHERE LOWER(email) = LOWER(?) OR LOWER(username) = LOWER(?)
  `);
  const insertUser = database.prepare(`
    INSERT INTO users (id, email, username, role, password_salt, password_hash, display_name, balance, best_balance, leaderboard_opt_in, country, preferred_currency, created_at)
    VALUES (?, ?, ?, 'user', ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  database.transaction(() => {
    const legacyUsers = database.prepare(`
      SELECT id FROM users
      WHERE id IN ('demo-admin-user', 'demo-player-user')
         OR LOWER(email) IN ('admin@luckylounge.demo', 'player@luckylounge.demo')
    `).all();
    for (const row of legacyUsers) {
      database.prepare("DELETE FROM sessions WHERE user_id = ?").run(row.id);
      database.prepare("DELETE FROM user_achievements WHERE user_id = ?").run(row.id);
      database.prepare("DELETE FROM demo_wallet_transactions WHERE user_id = ?").run(row.id);
      database.prepare("DELETE FROM admin_credit_adjustments WHERE user_id = ?").run(row.id);
      database.prepare("DELETE FROM wallet_payment_methods WHERE user_id = ?").run(row.id);
      database.prepare("DELETE FROM wallet_ledger WHERE user_id = ?").run(row.id);
      database.prepare("DELETE FROM game_receipts WHERE scope_id = ?").run(`user:${row.id}`);
      database.prepare("DELETE FROM users WHERE id = ?").run(row.id);
    }

    if (!isDemoAccountsDisabled()) {
    const seedAccountStmt = database.prepare(`
      INSERT OR IGNORE INTO users (
        id, email, username, password_salt, password_hash, display_name, role,
        balance, best_balance, leaderboard_opt_in, country, preferred_currency, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const now = Date.now();
    const seededAccounts = [
      {
        id: "user-admin",
        email: "admin@baja.local",
        username: "admin",
        salt: "1ee345e4e467d3a2668db3835d1966ee",
        hash: "127473dd0a535a50ec565c9f991e98ef7d2844ad8667179823533bc45c77a849781e46622ae4f19b32b724ff963536131bb49825820ff9ab94897d9d2fa6326e",
        displayName: "Admin",
        role: "admin",
        balance: 4000,
      },
      {
        id: "user-rios",
        email: "rios@baja.local",
        username: "rios",
        salt: "9f16a1bec690daf7da56189faeb62722",
        hash: "321e228328e8f2fc93574d1ff73123af4b70897f03c4bcc4b59ca8d88ae26c150b2d704628300812fb58adcc04f14731e8ac5f0ac47d5152f5f4548828ce4849",
        displayName: "Rios",
        role: "admin",
        balance: 4000,
      },
      {
        id: "user-test",
        email: "test@baja.local",
        username: "test",
        salt: "75afe348d8a21c88d5be6d93e33340e6",
        hash: "3cd2345e633b97ac0a89c38e4f95ad6bb45bdf42d1acbf43d6a86a7861d320d1a2a97770a85a652251d04cf92dc42aa4312b79098a5e118e676ae48f9b1d442e",
        displayName: "Test User",
        role: "user",
        balance: 4000,
      },
    ];
    for (const acct of seededAccounts) {
      const existing = database
        .prepare("SELECT id FROM users WHERE id = ? OR LOWER(username) = LOWER(?) OR LOWER(email) = LOWER(?)")
        .get(acct.id, acct.username, acct.email);
      if (!existing) {
        seedAccountStmt.run(
          acct.id,
          acct.email,
          acct.username,
          acct.salt,
          acct.hash,
          acct.displayName,
          acct.role,
          acct.balance,
          acct.balance,
          0,
          "US",
          "USD",
          now,
        );
      }
    }
    }
  })();
  const updateGuest = database.prepare(`
    UPDATE sessions
    SET balance = ?, blackjack_state = ?, poker_state = ?
    WHERE id = ? AND user_id IS NULL
  `);
  const updateUser = database.prepare(`
    UPDATE users SET
      balance = ?,
      blackjack_state = ?,
      poker_state = ?,
      best_balance = MAX(best_balance, ?),
      games_played = games_played + ?,
      wins = wins + ?,
      slots_played = slots_played + ?,
      blackjack_played = blackjack_played + ?,
      roulette_played = roulette_played + ?,
      coin_played = coin_played + ?,
      dice_played = dice_played + ?,
      poker_played = poker_played + ?,
      baccarat_played = baccarat_played + ?,
      craps_played = craps_played + ?,
      threecard_played = threecard_played + ?
    WHERE id = ?
  `);
  const addAchievement = database.prepare(`
    INSERT OR IGNORE INTO user_achievements (user_id, achievement_id, unlocked_at)
    VALUES (?, ?, ?)
  `);
  const selectAchievements = database.prepare(`
    SELECT achievement_id
    FROM user_achievements
    WHERE user_id = ?
    ORDER BY unlocked_at, achievement_id
  `);
  const selectLeaderboard = database.prepare(`
    SELECT display_name AS displayName, best_balance AS bestBalance
    FROM users
    WHERE leaderboard_opt_in = 1
    ORDER BY best_balance DESC, display_name ASC
    LIMIT ?
  `);
  const updateProfileStatement = database.prepare(`
    UPDATE users SET display_name = ?, leaderboard_opt_in = ?, country = ?, preferred_currency = ?
    WHERE id = ?
  `);
  const updateCountryStatement = database.prepare(`
    UPDATE users SET country = ? WHERE id = ?
  `);
  const claimDailyRewardStatement = database.prepare(`
    UPDATE users
    SET balance = balance + ?, best_balance = MAX(best_balance, balance + ?), last_daily_reward_day = ?
    WHERE id = ? AND (last_daily_reward_day IS NULL OR last_daily_reward_day <> ?)
  `);
  const selectWalletTransaction = database.prepare(`
    SELECT kind, method, amount, balance_after AS balanceAfter, created_at AS createdAt
    FROM demo_wallet_transactions WHERE user_id = ? AND request_id = ?
  `);
  const selectWalletHistory = database.prepare(`
    SELECT kind, method, amount, balance_after AS balanceAfter, created_at AS createdAt
    FROM demo_wallet_transactions WHERE user_id = ? ORDER BY id DESC LIMIT 20
  `);
  const insertWalletTransaction = database.prepare(`
    INSERT INTO demo_wallet_transactions (user_id, request_id, kind, method, amount, balance_after, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const selectPaymentMethods = database.prepare(`
    SELECT id, type, brand, label, holder_name AS holderName, last4, expiry, is_default AS isDefault, created_at AS createdAt
    FROM wallet_payment_methods
    WHERE user_id = ?
    ORDER BY is_default DESC, created_at DESC
  `);
  const findPaymentMethod = database.prepare(`
    SELECT id, type, brand, label, holder_name AS holderName, last4, expiry, is_default AS isDefault, created_at AS createdAt
    FROM wallet_payment_methods
    WHERE id = ? AND user_id = ?
  `);
  const clearDefaultPaymentMethods = database.prepare(`
    UPDATE wallet_payment_methods SET is_default = 0 WHERE user_id = ?
  `);
  const setDefaultPaymentMethodStmt = database.prepare(`
    UPDATE wallet_payment_methods SET is_default = 1 WHERE id = ? AND user_id = ?
  `);
  const insertPaymentMethod = database.prepare(`
    INSERT INTO wallet_payment_methods (
      id, user_id, type, brand, label, holder_name, last4, expiry, is_default, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const deletePaymentMethodStmt = database.prepare(`
    DELETE FROM wallet_payment_methods WHERE id = ? AND user_id = ?
  `);
  const selectWalletLedgerByRequest = database.prepare(`
    SELECT
      id, reference_code AS referenceCode, kind, method_type AS methodType, method_label AS methodLabel,
      amount, bonus_amount AS bonusAmount, currency, money_cents AS moneyCents,
      balance_after AS balanceAfter, status, created_at AS createdAt
    FROM wallet_ledger
    WHERE user_id = ? AND request_id = ?
  `);
  const selectWalletLedgerHistory = database.prepare(`
    SELECT
      id, reference_code AS referenceCode, kind, method_type AS methodType, method_label AS methodLabel,
      amount, bonus_amount AS bonusAmount, currency, money_cents AS moneyCents,
      balance_after AS balanceAfter, status, created_at AS createdAt
    FROM wallet_ledger
    WHERE user_id = ?
    ORDER BY id DESC
    LIMIT 40
  `);
  const insertWalletLedger = database.prepare(`
    INSERT INTO wallet_ledger (
      user_id, request_id, reference_code, kind, method_type, method_label,
      amount, bonus_amount, currency, money_cents, balance_after, status, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const selectWalletTotals = database.prepare(`
    SELECT
      COALESCE(SUM(CASE WHEN kind = 'deposit' THEN amount ELSE 0 END), 0) AS totalDeposited,
      COALESCE(SUM(CASE WHEN kind = 'deposit' THEN bonus_amount ELSE 0 END), 0) AS totalBonusEarned,
      COALESCE(SUM(CASE WHEN kind = 'withdrawal' THEN amount ELSE 0 END), 0) AS totalWithdrawn,
      COALESCE(SUM(CASE WHEN kind = 'deposit' THEN 1 ELSE 0 END), 0) AS depositCount,
      COALESCE(SUM(CASE WHEN kind = 'withdrawal' THEN 1 ELSE 0 END), 0) AS withdrawalCount
    FROM wallet_ledger
    WHERE user_id = ?
  `);
  const aggregateWalletCredits = database.prepare(`
    SELECT
      COALESCE(SUM(CASE WHEN user_id IS NULL THEN balance ELSE 0 END), 0)
      + COALESCE((SELECT SUM(balance) FROM users), 0) AS total
    FROM sessions
  `);
  const guestExposureRows = database.prepare(`
    SELECT balance, blackjack_state, poker_state
    FROM sessions
    WHERE user_id IS NULL
  `);
  const accountExposureRows = database.prepare(`
    SELECT balance, blackjack_state, poker_state
    FROM users
  `);
  const adminListUsers = database.prepare(`
    SELECT
      id,
      email,
      username,
      role,
      display_name AS displayName,
      balance,
      best_balance AS bestBalance,
      games_played AS gamesPlayed,
      wins,
      leaderboard_opt_in AS leaderboardOptIn,
      created_at AS createdAt
    FROM users
    WHERE LOWER(email) LIKE ? ESCAPE '\\'
       OR LOWER(COALESCE(username, '')) LIKE ? ESCAPE '\\'
       OR display_name LIKE ? ESCAPE '\\'
    ORDER BY display_name ASC
    LIMIT 50
  `);
  const adminFindUser = database.prepare(`
    SELECT id, email, username, role, display_name AS displayName, balance
    FROM users
    WHERE LOWER(email) = LOWER(?) OR LOWER(username) = LOWER(?)
  `);
  const adminAddCredits = database.prepare(`
    UPDATE users
    SET balance = ?, best_balance = MAX(best_balance, ?)
    WHERE id = ?
  `);
  const insertAdminCreditAdjustment = database.prepare(`
    INSERT INTO admin_credit_adjustments (
      user_id, amount, balance_before, balance_after, note, created_at
    ) VALUES (?, ?, ?, ?, ?, ?)
  `);
  const selectAdminCreditAdjustments = database.prepare(`
    SELECT
      a.id,
      u.email,
      u.username,
      u.display_name AS displayName,
      a.amount,
      a.balance_before AS balanceBefore,
      a.balance_after AS balanceAfter,
      a.note,
      a.created_at AS createdAt
    FROM admin_credit_adjustments a
    JOIN users u ON u.id = a.user_id
    ORDER BY a.id DESC
    LIMIT ?
  `);
  const selectAggregateStats = database.prepare(`
    SELECT
      COUNT(*) AS totalAccounts,
      COALESCE(SUM(games_played), 0) AS totalGamesPlayed,
      COALESCE(SUM(wins), 0) AS totalWins,
      COALESCE(SUM(slots_played), 0) AS slots,
      COALESCE(SUM(blackjack_played), 0) AS blackjack,
      COALESCE(SUM(baccarat_played), 0) AS baccarat,
      COALESCE(SUM(poker_played), 0) AS poker,
      COALESCE(SUM(threecard_played), 0) AS threecard,
      COALESCE(SUM(roulette_played), 0) AS roulette,
      COALESCE(SUM(craps_played), 0) AS craps,
      COALESCE(SUM(coin_played), 0) AS coin,
      COALESCE(SUM(dice_played), 0) AS dice
    FROM users
  `);
  const selectGameReceipt = database.prepare(`
    SELECT command_type AS commandType, payload_hash AS payloadHash, response_json AS responseJson,
      balance_after AS balanceAfter, created_at AS createdAt
    FROM game_receipts
    WHERE scope_id = ? AND request_id = ?
  `);
  const insertGameReceipt = database.prepare(`
    INSERT INTO game_receipts (
      scope_id, request_id, command_type, payload_hash, response_json, balance_after, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const selectSlotSpinByIdempotency = database.prepare(`
    SELECT id, scope_id, game_id, bet, payout, balance_after, grid_json, win_lines_json,
      bonus_state_json, frozen_wilds_json, free_spins_left, idempotency_key, created_at
    FROM slot_spins
    WHERE scope_id = ? AND idempotency_key = ?
    ORDER BY created_at DESC
    LIMIT 1
  `);
  const insertSlotSpin = database.prepare(`
    INSERT INTO slot_spins (
      id, scope_id, game_id, bet, payout, balance_after, grid_json, win_lines_json,
      bonus_state_json, frozen_wilds_json, free_spins_left, idempotency_key, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const selectSlotSpinsByScope = database.prepare(`
    SELECT id, scope_id, game_id, bet, payout, balance_after, grid_json, win_lines_json,
      bonus_state_json, frozen_wilds_json, free_spins_left, idempotency_key, created_at
    FROM slot_spins
    WHERE scope_id = ?
    ORDER BY created_at DESC
    LIMIT ?
  `);
  const upsertSlotSession = database.prepare(`
    INSERT INTO slot_sessions (
      scope_id, game_id, active_game_id, free_spins_left, frozen_wilds_json, pending_win, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(scope_id) DO UPDATE SET
      game_id = excluded.game_id,
      active_game_id = excluded.active_game_id,
      free_spins_left = excluded.free_spins_left,
      frozen_wilds_json = excluded.frozen_wilds_json,
      pending_win = excluded.pending_win,
      updated_at = excluded.updated_at
  `);
  const selectSlotSession = database.prepare(`
    SELECT scope_id, game_id, active_game_id, free_spins_left, frozen_wilds_json, pending_win, updated_at
    FROM slot_sessions
    WHERE scope_id = ?
  `);

  function parseStoredState(serialized, owner, field) {
    if (!serialized) return null;
    try {
      return JSON.parse(serialized);
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
      console.warn(`Ignoring invalid persisted ${field} for ${owner}.`);
      return null;
    }
  }

  function get(id) {
    if (!id) return undefined;
    const row = selectSession.get(id);
    if (!row) return undefined;

    return {
      id: row.id,
      userId: row.user_id ?? null,
      balance: row.user_id ? row.user_balance : row.session_balance,
      createdAt: row.session_created_at,
      blackjack: parseStoredState(
        row.user_id ? row.user_blackjack_state : row.session_blackjack_state,
        row.user_id ? `user ${row.user_id}` : `session ${row.id}`,
        "blackjack state",
      ),
      poker: parseStoredState(
        row.user_id ? row.user_poker_state : row.session_poker_state,
        row.user_id ? `user ${row.user_id}` : `session ${row.id}`,
        "video poker state",
      ),
      account: row.user_id ? {
        email: row.email,
        username: row.username ?? null,
        role: row.role || "user",
        displayName: row.display_name,
        bestBalance: row.best_balance,
        gamesPlayed: row.games_played,
        wins: row.wins,
        games: {
          slots: row.slots_played,
          blackjack: row.blackjack_played,
          roulette: row.roulette_played,
          coin: row.coin_played,
          dice: row.dice_played,
          poker: row.poker_played,
          baccarat: row.baccarat_played ?? 0,
          craps: row.craps_played ?? 0,
          threecard: row.threecard_played ?? 0,
        },
        leaderboardOptIn: Boolean(row.leaderboard_opt_in),
        lastDailyRewardDay: row.last_daily_reward_day,
        country: row.country || "US",
        preferredCurrency: row.preferred_currency ?? null,
        achievements: selectAchievements.all(row.user_id).map((achievement) => achievement.achievement_id),
      } : null,
    };
  }

  function getByEmail(email) {
    return getUserByEmail.get(email);
  }

  function getByIdentifier(identifier) {
    return getUserByIdentifier.get(identifier, identifier);
  }

  function persist(session, changes) {
    const { balance, gameResult } = changes;
    const blackjack = Object.hasOwn(changes, "blackjack") ? changes.blackjack : session.blackjack;
    const poker = Object.hasOwn(changes, "poker") ? changes.poker : session.poker;
    const serializedHand = blackjack ? JSON.stringify(blackjack) : null;
    const serializedPokerHand = poker ? JSON.stringify(poker) : null;
    if (!session.userId) {
      const result = updateGuest.run(balance, serializedHand, serializedPokerHand, session.id);
      if (result.changes !== 1) throw new Error("Cannot update a missing guest session.");
      return { session: get(session.id), newAchievements: [] };
    }

    const completed = gameResult ? 1 : 0;
    const result = updateUser.run(
      balance,
      serializedHand,
      serializedPokerHand,
      balance,
      completed,
      gameResult?.won ? 1 : 0,
      isSlotGameId(gameResult?.game) ? 1 : 0,
      gameResult?.game === "blackjack" ? 1 : 0,
      gameResult?.game === "roulette" ? 1 : 0,
      gameResult?.game === "coin" ? 1 : 0,
      gameResult?.game === "dice" ? 1 : 0,
      gameResult?.game === "poker" ? 1 : 0,
      gameResult?.game === "baccarat" ? 1 : 0,
      gameResult?.game === "craps" ? 1 : 0,
      gameResult?.game === "threecard" ? 1 : 0,
      session.userId,
    );
    if (result.changes !== 1) throw new Error("Cannot update a missing player account.");

    const user = selectSession.get(session.id);
    const unlocked = [];
    if (gameResult) {
      const gameTypesPlayed = [
        "slots_played",
        "blackjack_played",
        "roulette_played",
        "coin_played",
        "dice_played",
        "poker_played",
        "baccarat_played",
        "craps_played",
        "threecard_played",
      ]
        .filter((column) => user[column] > 0).length;
      const candidates = [
        [user.games_played >= 1, "first-game"],
        [user.games_played >= 10, "ten-games"],
        [user.wins >= 1, "first-win"],
        [gameTypesPlayed >= 3, "game-explorer"],
        [gameResult.patternBonus === true, "pattern-finder"],
      ];
      for (const [eligible, achievementId] of candidates) {
        if (eligible && addAchievement.run(session.userId, achievementId, Date.now()).changes === 1) {
          unlocked.push(achievementId);
        }
      }
    }

    return { session: get(session.id), newAchievements: unlocked };
  }

  return {
    get,
    getByEmail,
    getByIdentifier,
    create(id, balance, createdAt) {
      insertSession.run(id, balance, createdAt);
      return get(id);
    },
    register({ anonymousSessionId, sessionId, userId, email, username = null, passwordSalt, passwordHash, displayName, leaderboardOptIn, country = "US", preferredCurrency = null, createdAt }) {
      return database.transaction(() => {
        const anonymous = get(anonymousSessionId);
        if (!anonymous || anonymous.userId) throw new Error("A guest session is required to create an account.");
        insertUser.run(userId, email, username || null, passwordSalt, passwordHash, displayName, anonymous.balance, anonymous.balance, leaderboardOptIn ? 1 : 0, country, preferredCurrency, createdAt);
        insertAccountSession.run(sessionId, createdAt, userId);
        database.prepare(`
          INSERT OR IGNORE INTO game_receipts (
            scope_id, request_id, command_type, payload_hash, response_json, balance_after, created_at
          )
          SELECT ?, request_id, command_type, payload_hash, response_json, balance_after, created_at
          FROM game_receipts
          WHERE scope_id = ?
        `).run(`user:${userId}`, `session:${anonymousSessionId}`);
        database.prepare("DELETE FROM game_receipts WHERE scope_id = ?").run(`session:${anonymousSessionId}`);
        deleteSession.run(anonymousSessionId);
        return get(sessionId);
      })();
    },
    createLoginSession({ currentSessionId, sessionId, userId, country = null, createdAt }) {
      return database.transaction(() => {
        const current = get(currentSessionId);
        if (country) {
          updateCountryStatement.run(country, userId);
        }
        insertAccountSession.run(sessionId, createdAt, userId);
        if (current) deleteSession.run(currentSessionId);
        return get(sessionId);
      })();
    },
    createGuestAfterLogout({ currentSessionId, sessionId, balance, createdAt }) {
      return database.transaction(() => {
        deleteSession.run(currentSessionId);
        insertSession.run(sessionId, balance, createdAt);
        return get(sessionId);
      })();
    },
    resetGuestBalance(id, balance) {
      return database.transaction(() => {
        const session = get(id);
        if (!session || session.userId) return null;
        updateGuest.run(
          balance,
          session.blackjack ? JSON.stringify(session.blackjack) : null,
          session.poker ? JSON.stringify(session.poker) : null,
          id,
        );
        return get(id);
      })();
    },
    update(id, changes) {
      const session = get(id);
      if (!session) throw new Error("Cannot update a missing player session.");
      return persist(session, changes).session;
    },
    recordGame(id, changes) {
      const session = get(id);
      if (!session) throw new Error("Cannot update a missing player session.");
      return persist(session, changes);
    },
    getGameReceipt(scopeId, requestId) {
      const receipt = selectGameReceipt.get(scopeId, requestId);
      return receipt ? {
        ...receipt,
        response: JSON.parse(receipt.responseJson),
      } : null;
    },
    saveGameReceipt({ scopeId, requestId, commandType, payloadHash, response, createdAt }) {
      insertGameReceipt.run(
        scopeId,
        requestId,
        commandType,
        payloadHash,
        JSON.stringify(response),
        response.balance,
        createdAt,
      );
    },
    updateProfile(id, { displayName, leaderboardOptIn, country, preferredCurrency }) {
      const session = get(id);
      if (!session?.userId) throw new Error("An account is required to update a profile.");
      const nextCountry = country ?? session.account?.country ?? "US";
      const nextPreferred = preferredCurrency === undefined
        ? (session.account?.preferredCurrency ?? null)
        : preferredCurrency;
      const result = updateProfileStatement.run(
        displayName,
        leaderboardOptIn ? 1 : 0,
        nextCountry,
        nextPreferred,
        session.userId,
      );
      if (result.changes !== 1) throw new Error("Cannot update this account profile.");
      return get(id);
    },
    claimDailyReward(id, { amount, day }) {
      const session = get(id);
      if (!session?.userId) return { error: "Sign in to claim the daily demo-credit grant." };
      return database.transaction(() => {
        const result = claimDailyRewardStatement.run(amount, amount, day, session.userId, day);
        if (result.changes !== 1) return { error: "Today's demo-credit grant has already been claimed." };
        return { session: get(id), amount };
      })();
    },
    demoWalletHistory(id) {
      const session = get(id);
      if (!session?.userId) throw new Error("Sign in to view the demo wallet.");
      return selectWalletHistory.all(session.userId);
    },
    demoWalletTransfer(id, { requestId, kind, method, amount }) {
      return database.transaction(() => {
        const session = get(id);
        if (!session?.userId) return { error: "Sign in to use the demo wallet." };
        const previous = selectWalletTransaction.get(session.userId, requestId);
        if (previous) {
          if (previous.kind !== kind || previous.method !== method || previous.amount !== amount) {
            return { error: "This request ID was already used for a different simulation." };
          }
          return { balance: session.balance, transaction: previous, duplicate: true };
        }
        if (kind === "withdrawal" && amount > session.balance) {
          return { error: "The simulated withdrawal exceeds your available demo credits." };
        }
        const balance = session.balance + (kind === "deposit" ? amount : -amount);
        if (!Number.isSafeInteger(balance)) return { error: "The demo balance is too large." };
        persist(session, { balance });
        insertWalletTransaction.run(session.userId, requestId, kind, method, amount, balance, Date.now());
        return { balance, transaction: selectWalletTransaction.get(session.userId, requestId), duplicate: false };
      })();
    },
    listPaymentMethods(id) {
      const session = get(id);
      if (!session?.userId) throw new Error("Sign in to manage payment methods.");
      return selectPaymentMethods.all(session.userId).map((row) => ({
        ...row,
        isDefault: Boolean(row.isDefault),
      }));
    },
    addPaymentMethod(id, { methodId, type, brand, label, holderName, last4, expiry = null, setDefault = false }) {
      return database.transaction(() => {
        const session = get(id);
        if (!session?.userId) return { error: "Sign in to link a card or bank account.", status: 401 };
        const existing = selectPaymentMethods.all(session.userId);
        if (existing.length >= 10) {
          return { error: "You can save up to 10 payment methods. Remove one first.", status: 409 };
        }
        const makeDefault = setDefault || existing.length === 0;
        if (makeDefault) {
          clearDefaultPaymentMethods.run(session.userId);
        }
        insertPaymentMethod.run(
          methodId,
          session.userId,
          type,
          brand,
          label,
          holderName,
          last4,
          expiry,
          makeDefault ? 1 : 0,
          Date.now(),
        );
        return {
          method: {
            ...findPaymentMethod.get(methodId, session.userId),
            isDefault: makeDefault,
          },
          methods: selectPaymentMethods.all(session.userId).map((row) => ({
            ...row,
            isDefault: Boolean(row.isDefault),
          })),
        };
      })();
    },
    setDefaultPaymentMethod(id, methodId) {
      return database.transaction(() => {
        const session = get(id);
        if (!session?.userId) return { error: "Sign in to manage payment methods.", status: 401 };
        const found = findPaymentMethod.get(methodId, session.userId);
        if (!found) return { error: "Payment method not found.", status: 404 };
        clearDefaultPaymentMethods.run(session.userId);
        setDefaultPaymentMethodStmt.run(methodId, session.userId);
        return {
          methods: selectPaymentMethods.all(session.userId).map((row) => ({
            ...row,
            isDefault: Boolean(row.isDefault),
          })),
        };
      })();
    },
    deletePaymentMethod(id, methodId) {
      return database.transaction(() => {
        const session = get(id);
        if (!session?.userId) return { error: "Sign in to manage payment methods.", status: 401 };
        const found = findPaymentMethod.get(methodId, session.userId);
        if (!found) return { error: "Payment method not found.", status: 404 };
        deletePaymentMethodStmt.run(methodId, session.userId);
        const remaining = selectPaymentMethods.all(session.userId);
        if (found.isDefault && remaining.length > 0) {
          setDefaultPaymentMethodStmt.run(remaining[0].id, session.userId);
        }
        return {
          methods: selectPaymentMethods.all(session.userId).map((row) => ({
            ...row,
            isDefault: Boolean(row.isDefault),
          })),
        };
      })();
    },
    walletSummary(id) {
      const session = get(id);
      if (!session?.userId) throw new Error("Sign in to view your wallet.");
      const methods = selectPaymentMethods.all(session.userId).map((row) => ({
        ...row,
        isDefault: Boolean(row.isDefault),
      }));
      const ledgerRows = selectWalletLedgerHistory.all(session.userId);
      const legacyRows = selectWalletHistory.all(session.userId).map((row, idx) => ({
        id: `legacy-${idx}-${row.createdAt}`,
        referenceCode: "DEMO-HIST",
        kind: row.kind,
        methodType: row.method === "bank" ? "bank" : "paypal",
        methodLabel: row.method === "bank" ? "Bank Transfer" : "PayPal",
        amount: row.amount,
        bonusAmount: 0,
        currency: "USD",
        moneyCents: row.amount * 25,
        balanceAfter: row.balanceAfter,
        status: "completed",
        createdAt: row.createdAt,
      }));
      const transactions = [...ledgerRows, ...legacyRows]
        .sort((a, b) => Number(b.createdAt) - Number(a.createdAt))
        .slice(0, 40);
      const totals = selectWalletTotals.get(session.userId);
      return {
        balance: session.balance,
        methods,
        transactions,
        totals: {
          totalDeposited: Number(totals?.totalDeposited ?? 0),
          totalBonusEarned: Number(totals?.totalBonusEarned ?? 0),
          totalWithdrawn: Number(totals?.totalWithdrawn ?? 0),
          depositCount: Number(totals?.depositCount ?? 0),
          withdrawalCount: Number(totals?.withdrawalCount ?? 0),
        },
      };
    },
    walletTransfer(id, { requestId, referenceCode, kind, methodId = null, methodType, methodLabel, amount, currency = "USD" }) {
      return database.transaction(() => {
        const session = get(id);
        if (!session?.userId) return { error: "Sign in to use the Cashier Wallet.", status: 401 };
        const previous = selectWalletLedgerByRequest.get(session.userId, requestId);
        if (previous) {
          if (previous.kind !== kind || previous.amount !== amount) {
            return { error: "This request ID was already used for a different transfer.", status: 409 };
          }
          return {
            balance: session.balance,
            transaction: previous,
            totals: selectWalletTotals.get(session.userId),
            duplicate: true,
          };
        }

        let resolvedType = methodType;
        let resolvedLabel = methodLabel;
        if (methodId) {
          const savedMethod = findPaymentMethod.get(methodId, session.userId);
          if (!savedMethod) {
            return { error: "Selected card or bank account was not found.", status: 404 };
          }
          resolvedType = savedMethod.type;
          resolvedLabel = savedMethod.type === "paypal"
            ? `${savedMethod.brand} (${savedMethod.last4})`
            : `${savedMethod.brand} •••• ${savedMethod.last4}`;
        }

        let bonusAmount = 0;
        if (kind === "deposit") {
          if (amount >= 5000) bonusAmount = Math.round(amount * 0.15);
          else if (amount >= 2000) bonusAmount = Math.round(amount * 0.10);
          else if (amount >= 500) bonusAmount = Math.round(amount * 0.05);
        } else if (amount > session.balance) {
          return { error: "Withdrawal exceeds your available balance.", status: 409 };
        }

        const delta = kind === "deposit" ? amount + bonusAmount : -amount;
        const balance = session.balance + delta;
        if (!Number.isSafeInteger(balance) || balance < 0) {
          return { error: "The resulting wallet balance is invalid.", status: 409 };
        }

        const normalizedCurrency = currency === "MXN" ? "MXN" : "USD";
        const moneyCents = normalizedCurrency === "MXN" ? amount * 500 : amount * 25;

        persist(session, { balance });
        insertWalletLedger.run(
          session.userId,
          requestId,
          referenceCode,
          kind,
          resolvedType,
          resolvedLabel,
          amount,
          bonusAmount,
          normalizedCurrency,
          moneyCents,
          balance,
          "completed",
          Date.now(),
        );
        return {
          balance,
          transaction: selectWalletLedgerByRequest.get(session.userId, requestId),
          totals: selectWalletTotals.get(session.userId),
          duplicate: false,
        };
      })();
    },
    leaderboard(limit = 10) {
      return selectLeaderboard.all(limit);
    },
    adminUsers(search = "") {
      const normalized = String(search).trim().toLowerCase().replaceAll("\\", "\\\\").replaceAll("%", "\\%").replaceAll("_", "\\_");
      const pattern = `%${normalized}%`;
      return adminListUsers.all(pattern, pattern, pattern);
    },
    listAdminCreditAdjustments(limit = 25) {
      return selectAdminCreditAdjustments.all(limit);
    },
    aggregateGameStats() {
      const row = selectAggregateStats.get();
      const totalGamesPlayed = Number(row?.totalGamesPlayed ?? 0);
      const totalWins = Number(row?.totalWins ?? 0);
      return {
        totalAccounts: Number(row?.totalAccounts ?? 0),
        totalGamesPlayed,
        totalWins,
        winRate: totalGamesPlayed > 0 ? totalWins / totalGamesPlayed : 0,
        byGame: {
          slots: Number(row?.slots ?? 0),
          blackjack: Number(row?.blackjack ?? 0),
          baccarat: Number(row?.baccarat ?? 0),
          poker: Number(row?.poker ?? 0),
          threecard: Number(row?.threecard ?? 0),
          roulette: Number(row?.roulette ?? 0),
          craps: Number(row?.craps ?? 0),
          coin: Number(row?.coin ?? 0),
          dice: Number(row?.dice ?? 0),
        },
      };
    },
    adminAddUserCredits({ email, identifier, amount, note = null }) {
      return database.transaction(() => {
        const lookup = String(identifier ?? email ?? "").trim().toLowerCase();
        const user = adminFindUser.get(lookup, lookup);
        if (!user) {
          return {
            error: identifier !== undefined
              ? "No user account matches that username or email."
              : "No user account matches that email.",
          };
        }
        const balanceAfter = user.balance + amount;
        if (!Number.isSafeInteger(balanceAfter) || balanceAfter > 9_000_000_000_000_000) {
          return { error: "The resulting balance is too large." };
        }
        const updated = adminAddCredits.run(balanceAfter, balanceAfter, user.id);
        if (updated.changes !== 1) throw new Error("Cannot update the selected user.");
        insertAdminCreditAdjustment.run(user.id, amount, user.balance, balanceAfter, note, Date.now());
        return {
          email: user.email,
          displayName: user.displayName,
          balanceBefore: user.balance,
          amount,
          balanceAfter,
        };
      })();
    },
    aggregateWalletCredits() {
      return aggregateWalletCredits.get().total;
    },
    databaseHealth() {
      let integrity = "unknown";
      let foreignKeyViolations = [];
      let malformedState = 0;
      let journalMode = "unknown";
      let foreignKeysEnabled = false;
      try {
        integrity = database.pragma("quick_check", { simple: true });
      } catch {}
      try {
        foreignKeyViolations = database.pragma("foreign_key_check");
      } catch {}
      try {
        malformedState = database.prepare(`
          SELECT
            (SELECT COUNT(*) FROM sessions
              WHERE (blackjack_state IS NOT NULL AND NOT json_valid(blackjack_state))
                OR (poker_state IS NOT NULL AND NOT json_valid(poker_state)))
            + (SELECT COUNT(*) FROM users
              WHERE (blackjack_state IS NOT NULL AND NOT json_valid(blackjack_state))
                OR (poker_state IS NOT NULL AND NOT json_valid(poker_state))) AS count
        `).get().count;
      } catch {}
      try {
        journalMode = database.pragma("journal_mode", { simple: true });
      } catch {}
      try {
        foreignKeysEnabled = database.pragma("foreign_keys", { simple: true }) === 1;
      } catch {}
      return {
        ok: integrity === "ok" && foreignKeyViolations.length === 0 && malformedState === 0,
        integrity,
        journalMode,
        foreignKeysEnabled,
        foreignKeyViolations: foreignKeyViolations.length,
        malformedState,
      };
    },
    getHealthDiagnostics() {
      const diagnostics = {
        driver: "sqlite",
        connectivity: false,
        pool: null,
        integrity: null,
        foreignKeys: null,
        malformedSessions: null,
        ledgerInvariant: null,
      };
      try {
        const start = Date.now();
        database.pragma("quick_check", { simple: true });
        database.prepare("SELECT 1").get();
        diagnostics.connectivity = true;
        diagnostics.responseTimeMs = Date.now() - start;
      } catch (error) {
        diagnostics.connectivityError = error.message;
        return diagnostics;
      }
      try {
        diagnostics.integrity = database.pragma("quick_check", { simple: true }) === "ok";
      } catch (error) {
        diagnostics.integrityError = error.message;
      }
      try {
        diagnostics.foreignKeys = database.pragma("foreign_keys", { simple: true }) === 1;
      } catch (error) {
        diagnostics.foreignKeysError = error.message;
      }
      try {
        const malformed = database.prepare(`
          SELECT
            (SELECT COUNT(*) FROM sessions
              WHERE (blackjack_state IS NOT NULL AND NOT json_valid(blackjack_state))
                OR (poker_state IS NOT NULL AND NOT json_valid(poker_state)))
            + (SELECT COUNT(*) FROM users
              WHERE (blackjack_state IS NOT NULL AND NOT json_valid(blackjack_state))
                OR (poker_state IS NOT NULL AND NOT json_valid(poker_state))) AS count
        `).get().count;
        diagnostics.malformedSessions = malformed;
      } catch (error) {
        diagnostics.malformedSessionsError = error.message;
      }
      diagnostics.ok =
        diagnostics.connectivity &&
        diagnostics.integrity !== false &&
        (diagnostics.malformedSessions ?? 0) === 0;
      return diagnostics;
    },
    aggregateGameExposure() {
      const guests = guestExposureRows.all();
      const accounts = accountExposureRows.all();
      const exposures = [...guests, ...accounts];
      let blackjackPayoutExposure = 0;
      let videoPokerPayoutExposure = 0;
      for (const row of exposures) {
        if (row.blackjack_state) {
          const hand = parseStoredState(row.blackjack_state, "aggregate exposure", "blackjack state");
          if (!hand) continue;
          const stakes = Array.isArray(hand.hands)
            ? hand.hands.reduce((total, playerHand) => total + (playerHand.status === "playing" || playerHand.status === "stood" ? playerHand.bet : 0), 0)
            : hand.status === "playing" ? hand.bet : 0;
          blackjackPayoutExposure += stakes * 2;
        }
        if (row.poker_state) {
          const poker = parseStoredState(row.poker_state, "aggregate exposure", "video poker state");
          if (poker?.status === "draw") videoPokerPayoutExposure += poker.bet * 250;
        }
      }
      return {
        walletCredits: aggregateWalletCredits.get().total,
        blackjackPayoutExposure,
        videoPokerPayoutExposure,
        maximumUnsettledPayout: blackjackPayoutExposure + videoPokerPayoutExposure,
      };
    },
    get db() {
      return database;
    },
    transaction(callback) {
      return database.transaction(callback)();
    },
    close() {
      if (database.open) database.close();
    },
    /* ========================================================================
       Slot spin ledger & per-session slot state persistence
       ======================================================================== */
    recordSpin({ scopeId, gameId, bet, payout, balanceAfter, grid, winLines,
      bonusState, frozenWilds, freeSpinsLeft, idempotencyKey, createdAt = Date.now() }) {
      const spinId = randomUUID();
      insertSlotSpin.run(
        spinId,
        scopeId,
        gameId,
        bet,
        payout,
        balanceAfter,
        JSON.stringify(grid),
        JSON.stringify(winLines),
        bonusState ? JSON.stringify(bonusState) : null,
        frozenWilds ? JSON.stringify(frozenWilds) : null,
        freeSpinsLeft ?? 0,
        idempotencyKey ?? null,
        createdAt,
      );
      return {
        spinId,
        scopeId,
        gameId,
        bet,
        payout,
        balanceAfter,
        grid,
        winLines,
        bonusState,
        frozenWilds,
        freeSpinsLeft: freeSpinsLeft ?? 0,
        idempotencyKey,
        createdAt,
      };
    },
    listSlotSpins(scopeId, limit = 50) {
      const rows = selectSlotSpinsByScope.all(scopeId, Math.min(limit, 500));
      return rows.map((row) => ({
        id: row.id,
        scopeId: row.scope_id,
        gameId: row.game_id,
        bet: row.bet,
        payout: row.payout,
        balanceAfter: row.balance_after,
        grid: JSON.parse(row.grid_json),
        winLines: JSON.parse(row.win_lines_json),
        bonusState: row.bonus_state_json ? JSON.parse(row.bonus_state_json) : null,
        frozenWilds: row.frozen_wilds_json ? JSON.parse(row.frozen_wilds_json) : null,
        freeSpinsLeft: row.free_spins_left,
        idempotencyKey: row.idempotency_key,
        createdAt: row.created_at,
      }));
    },
    getSlotSpinByIdempotency(scopeId, idempotencyKey) {
      const row = selectSlotSpinByIdempotency.get(scopeId, idempotencyKey);
      if (!row) return null;
      return {
        spinId: row.id,
        scopeId: row.scope_id,
        gameId: row.game_id,
        bet: row.bet,
        payout: row.payout,
        balanceAfter: row.balance_after,
        grid: JSON.parse(row.grid_json),
        winLines: JSON.parse(row.win_lines_json),
        bonusState: row.bonus_state_json ? JSON.parse(row.bonus_state_json) : null,
        frozenWilds: row.frozen_wilds_json ? JSON.parse(row.frozen_wilds_json) : null,
        freeSpinsLeft: row.free_spins_left,
        idempotencyKey: row.idempotency_key,
        createdAt: row.created_at,
      };
    },
    getSlotSession(scopeId) {
      const row = selectSlotSession.get(scopeId);
      if (!row) return null;
      return {
        scopeId: row.scope_id,
        gameId: row.game_id,
        activeGameId: row.active_game_id,
        freeSpinsLeft: row.free_spins_left,
        frozenWilds: row.frozen_wilds_json ? JSON.parse(row.frozen_wilds_json) : null,
        pendingWin: row.pending_win,
        updatedAt: row.updated_at,
      };
    },
    saveSlotSession({ scopeId, gameId, activeGameId, freeSpinsLeft, frozenWilds, pendingWin, updatedAt = Date.now() }) {
      upsertSlotSession.run(
        scopeId,
        gameId ?? null,
        activeGameId ?? null,
        freeSpinsLeft ?? 0,
        frozenWilds ? JSON.stringify(frozenWilds) : null,
        pendingWin ?? 0,
        updatedAt,
      );
      return this.getSlotSession(scopeId);
    },
  };
}

/* ============================================================================
   PostgreSQL store (production, async). Mirrors the SQLite store interface
   but every method returns a Promise. Used when DATABASE_URL is configured.
   ============================================================================ */

function pgPlaceholder(index) {
  return `$${index}`;
}

function parseDatabaseHost(databaseUrl) {
  try {
    return new URL(String(databaseUrl || "")).hostname.toLowerCase();
  } catch {
    return "";
  }
}

export function isPrivateRailwayDatabaseUrl(databaseUrl) {
  const host = parseDatabaseHost(databaseUrl);
  return host === "railway.internal" || host.endsWith(".railway.internal");
}

/**
 * Resolves the `pg` Pool `ssl` option for a PostgreSQL connection string.
 * - Explicit `?sslmode=` always takes precedence (`disable` -> false,
 *   `require`/`prefer`/`no-verify` -> { rejectUnauthorized: false },
 *   `verify-ca`/`verify-full` -> { rejectUnauthorized: true }).
 * - Railway private network hosts (`*.railway.internal`) and local loopback
 *   hosts run over WireGuard / local sockets without TLS -> false.
 * - Public remote PostgreSQL hosts in production default to
 *   { rejectUnauthorized: false }.
 */
export function resolvePostgresSsl(databaseUrl, nodeEnv = process.env.NODE_ENV) {
  let sslMode = "";
  const host = parseDatabaseHost(databaseUrl);
  try {
    const parsed = new URL(String(databaseUrl || ""));
    sslMode = (parsed.searchParams.get("sslmode") || "").trim().toLowerCase();
  } catch {
    sslMode = "";
  }

  if (sslMode === "disable" || sslMode === "allow") {
    return false;
  }
  if (sslMode === "verify-ca" || sslMode === "verify-full") {
    return { rejectUnauthorized: true };
  }
  if (sslMode === "require" || sslMode === "prefer" || sslMode === "no-verify") {
    return { rejectUnauthorized: false };
  }

  if (
    isPrivateRailwayDatabaseUrl(databaseUrl) ||
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "::1"
  ) {
    return false;
  }

  return nodeEnv === "production" ? { rejectUnauthorized: false } : false;
}

function isUnreachableNetworkError(error) {
  if (!error) return false;
  const code = String(error.code || "");
  if (
    code === "ENOTFOUND" ||
    code === "EAI_AGAIN" ||
    code === "ECONNREFUSED" ||
    code === "ETIMEDOUT" ||
    code === "EHOSTUNREACH"
  ) {
    return true;
  }
  if (Array.isArray(error.errors) && error.errors.some(isUnreachableNetworkError)) {
    return true;
  }
  const msg = String(error.message || "");
  return msg.includes("ENOTFOUND") || msg.includes("EAI_AGAIN");
}

export const POSTGRES_BOOTSTRAP_SQL = `
  CREATE TABLE IF NOT EXISTS accounts (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    username TEXT UNIQUE,
    display_name TEXT NOT NULL UNIQUE,
    password_salt TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    balance BIGINT NOT NULL DEFAULT 0 CHECK (balance >= 0),
    best_balance BIGINT NOT NULL DEFAULT 0 CHECK (best_balance >= 0),
    games_played INTEGER NOT NULL DEFAULT 0,
    wins INTEGER NOT NULL DEFAULT 0,
    slots_played INTEGER NOT NULL DEFAULT 0,
    blackjack_played INTEGER NOT NULL DEFAULT 0,
    roulette_played INTEGER NOT NULL DEFAULT 0,
    baccarat_played INTEGER NOT NULL DEFAULT 0,
    craps_played INTEGER NOT NULL DEFAULT 0,
    threecard_played INTEGER NOT NULL DEFAULT 0,
    poker_played INTEGER NOT NULL DEFAULT 0,
    coin_played INTEGER NOT NULL DEFAULT 0,
    dice_played INTEGER NOT NULL DEFAULT 0,
    country TEXT NOT NULL DEFAULT 'US',
    preferred_currency TEXT CHECK (preferred_currency IN ('USD', 'MXN', 'credits')),
    leaderboard_opt_in INTEGER NOT NULL DEFAULT 0 CHECK (leaderboard_opt_in IN (0, 1)),
    last_daily_reward_day TEXT,
    blackjack_state TEXT,
    poker_state TEXT,
    created_at BIGINT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    balance BIGINT NOT NULL CHECK (balance >= 0),
    created_at BIGINT NOT NULL,
    user_id TEXT REFERENCES accounts(id) ON DELETE CASCADE,
    blackjack_state TEXT,
    poker_state TEXT
  );
  CREATE TABLE IF NOT EXISTS game_receipts (
    id BIGSERIAL PRIMARY KEY,
    scope_id TEXT NOT NULL,
    request_id TEXT NOT NULL,
    command_type TEXT NOT NULL,
    payload_hash TEXT NOT NULL,
    response_json TEXT NOT NULL,
    balance_after BIGINT NOT NULL CHECK (balance_after >= 0),
    created_at BIGINT NOT NULL,
    UNIQUE (scope_id, request_id)
  );
  CREATE INDEX IF NOT EXISTS game_receipts_scope_idx ON game_receipts (scope_id, request_id);
  CREATE INDEX IF NOT EXISTS game_receipts_created_idx ON game_receipts (created_at);
  CREATE INDEX IF NOT EXISTS accounts_email_idx ON accounts (LOWER(email));
  CREATE INDEX IF NOT EXISTS accounts_username_idx ON accounts (LOWER(username));
  CREATE INDEX IF NOT EXISTS sessions_user_id_idx ON sessions (user_id);
  CREATE TABLE IF NOT EXISTS user_achievements (
    user_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    achievement_id TEXT NOT NULL,
    unlocked_at BIGINT NOT NULL,
    PRIMARY KEY (user_id, achievement_id)
  );
  CREATE TABLE IF NOT EXISTS demo_wallet_transactions (
    id SERIAL PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES accounts(id),
    request_id TEXT NOT NULL,
    kind TEXT NOT NULL CHECK (kind IN ('deposit', 'withdrawal')),
    method TEXT NOT NULL CHECK (method IN ('paypal', 'bank')),
    amount INTEGER NOT NULL CHECK (amount BETWEEN 1 AND 10000),
    balance_after BIGINT NOT NULL CHECK (balance_after >= 0),
    created_at BIGINT NOT NULL,
    UNIQUE (user_id, request_id)
  );
  CREATE INDEX IF NOT EXISTS demo_wallet_transactions_user_idx ON demo_wallet_transactions (user_id);
  CREATE TABLE IF NOT EXISTS admin_credit_adjustments (
    id SERIAL PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES accounts(id),
    amount INTEGER NOT NULL CHECK (amount BETWEEN 1 AND 100000),
    balance_before BIGINT NOT NULL CHECK (balance_before >= 0),
    balance_after BIGINT NOT NULL CHECK (balance_after >= 0),
    note TEXT,
    created_at BIGINT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS wallet_payment_methods (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    type TEXT NOT NULL CHECK (type IN ('card', 'bank', 'paypal')),
    brand TEXT NOT NULL,
    label TEXT NOT NULL,
    holder_name TEXT NOT NULL,
    last4 TEXT NOT NULL,
    expiry TEXT,
    is_default INTEGER NOT NULL DEFAULT 0 CHECK (is_default IN (0, 1)),
    created_at BIGINT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS wallet_payment_methods_user_idx ON wallet_payment_methods (user_id, is_default DESC, created_at DESC);
  CREATE TABLE IF NOT EXISTS wallet_ledger (
    id SERIAL PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    request_id TEXT NOT NULL,
    reference_code TEXT NOT NULL,
    kind TEXT NOT NULL CHECK (kind IN ('deposit', 'withdrawal')),
    method_type TEXT NOT NULL CHECK (method_type IN ('card', 'bank', 'paypal')),
    method_label TEXT NOT NULL,
    amount INTEGER NOT NULL CHECK (amount BETWEEN 1 AND 10000),
    bonus_amount INTEGER NOT NULL DEFAULT 0 CHECK (bonus_amount >= 0),
    currency TEXT NOT NULL DEFAULT 'USD' CHECK (currency IN ('USD', 'MXN')),
    money_cents BIGINT NOT NULL,
    balance_after BIGINT NOT NULL CHECK (balance_after >= 0),
    status TEXT NOT NULL DEFAULT 'completed',
    created_at BIGINT NOT NULL,
    UNIQUE (user_id, request_id)
  );
  CREATE INDEX IF NOT EXISTS wallet_ledger_user_idx ON wallet_ledger (user_id, id DESC);
  CREATE TABLE IF NOT EXISTS operator_config (
    key TEXT PRIMARY KEY,
    value_json TEXT NOT NULL,
    updated_at BIGINT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS operator_deals (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    bonus_credits INTEGER NOT NULL,
    description TEXT NOT NULL,
    active INTEGER NOT NULL DEFAULT 1,
    created_at BIGINT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS support_tickets (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL,
    subject TEXT NOT NULL,
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    response TEXT NOT NULL DEFAULT '',
    created_at BIGINT NOT NULL,
    updated_at BIGINT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS slot_spins (
    id TEXT PRIMARY KEY,
    scope_id TEXT NOT NULL,
    game_id TEXT NOT NULL,
    bet INTEGER NOT NULL CHECK (bet >= 0),
    payout BIGINT NOT NULL CHECK (payout >= 0),
    balance_after BIGINT NOT NULL CHECK (balance_after >= 0),
    grid_json TEXT NOT NULL,
    win_lines_json TEXT NOT NULL,
    bonus_state_json TEXT,
    frozen_wilds_json TEXT,
    free_spins_left INTEGER NOT NULL DEFAULT 0 CHECK (free_spins_left >= 0),
    idempotency_key TEXT,
    created_at BIGINT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS slot_spins_scope_idx ON slot_spins (scope_id, created_at DESC);
  CREATE INDEX IF NOT EXISTS slot_spins_idempotency_idx ON slot_spins (scope_id, idempotency_key) WHERE idempotency_key IS NOT NULL;
  CREATE TABLE IF NOT EXISTS slot_sessions (
    scope_id TEXT PRIMARY KEY,
    game_id TEXT,
    active_game_id TEXT,
    free_spins_left INTEGER NOT NULL DEFAULT 0 CHECK (free_spins_left >= 0),
    frozen_wilds_json TEXT,
    pending_win BIGINT NOT NULL DEFAULT 0 CHECK (pending_win >= 0),
    updated_at BIGINT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS slot_sessions_game_idx ON slot_sessions (active_game_id);
  ALTER TABLE accounts ADD COLUMN IF NOT EXISTS username TEXT;
  ALTER TABLE accounts ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'user';
  ALTER TABLE accounts ADD COLUMN IF NOT EXISTS dice_played INTEGER NOT NULL DEFAULT 0;
  ALTER TABLE accounts ADD COLUMN IF NOT EXISTS baccarat_played INTEGER NOT NULL DEFAULT 0;
  ALTER TABLE accounts ADD COLUMN IF NOT EXISTS craps_played INTEGER NOT NULL DEFAULT 0;
  ALTER TABLE accounts ADD COLUMN IF NOT EXISTS threecard_played INTEGER NOT NULL DEFAULT 0;
  ALTER TABLE accounts ADD COLUMN IF NOT EXISTS country TEXT NOT NULL DEFAULT 'US';
  ALTER TABLE accounts ADD COLUMN IF NOT EXISTS preferred_currency TEXT;
  ALTER TABLE accounts DROP CONSTRAINT IF EXISTS accounts_preferred_currency_check;
  ALTER TABLE accounts ADD CONSTRAINT accounts_preferred_currency_check CHECK (preferred_currency IN ('USD', 'MXN', 'credits'));
  ALTER TABLE accounts ALTER COLUMN balance TYPE BIGINT;
  ALTER TABLE accounts ALTER COLUMN best_balance TYPE BIGINT;
  ALTER TABLE sessions ALTER COLUMN balance TYPE BIGINT;
  ALTER TABLE game_receipts ALTER COLUMN balance_after TYPE BIGINT;
  ALTER TABLE user_achievements ALTER COLUMN unlocked_at TYPE BIGINT;
  ALTER TABLE demo_wallet_transactions ALTER COLUMN balance_after TYPE BIGINT;
  ALTER TABLE demo_wallet_transactions ALTER COLUMN created_at TYPE BIGINT;
  ALTER TABLE admin_credit_adjustments ALTER COLUMN balance_before TYPE BIGINT;
  ALTER TABLE admin_credit_adjustments ALTER COLUMN balance_after TYPE BIGINT;
  ALTER TABLE admin_credit_adjustments ALTER COLUMN created_at TYPE BIGINT;
  ALTER TABLE wallet_payment_methods ALTER COLUMN created_at TYPE BIGINT;
  ALTER TABLE wallet_ledger ALTER COLUMN money_cents TYPE BIGINT;
  ALTER TABLE wallet_ledger ALTER COLUMN balance_after TYPE BIGINT;
  ALTER TABLE wallet_ledger ALTER COLUMN created_at TYPE BIGINT;
`;

function createPostgresSessionStore(databaseUrl, { allowInternalFallback = false } = {}) {
  let pool;
  try {
    const parsedPoolMax = Number.parseInt(process.env.DB_POOL_MAX ?? "10", 10);
    const poolMax = Number.isInteger(parsedPoolMax) && parsedPoolMax > 0 ? parsedPoolMax : 10;
    pool = new Pool({
      connectionString: databaseUrl,
      ssl: resolvePostgresSsl(databaseUrl),
      max: poolMax,
      connectionTimeoutMillis: 5000,
      idleTimeoutMillis: 30000,
      statement_timeout: 10000,
    });
    pool.on("error", () => {});
  } catch (error) {
    console.error("Failed to create PostgreSQL pool:", error.message);
    throw error;
  }

  let initialized = false;
  let initializationPromise = null;
  let fallbackStore = null;

  function activateSqliteFallback(error) {
    if (!fallbackStore) {
      console.warn(
        `Private Railway PostgreSQL host unreachable (${error?.code || error?.message || "network error"}); falling back to local SQLite store.`,
      );
      fallbackStore = createSqliteStore(openDatabase());
      pool.end().catch(() => {});
    }
    return fallbackStore;
  }

  function ensureInitialized() {
    if (initialized) return Promise.resolve();
    if (!initializationPromise) {
      initializationPromise = (async () => {
        const client = await pool.connect();
        try {
          await client.query("SELECT 1");
          await client.query("BEGIN");
          await client.query(POSTGRES_BOOTSTRAP_SQL);
          await client.query("COMMIT");
        } catch (error) {
          try {
            await client.query("ROLLBACK");
          } catch {}
          throw error;
        } finally {
          client.release();
        }
        initialized = true;
      })().catch((error) => {
        initializationPromise = null;
        throw error;
      });
    }
    return initializationPromise;
  }

  async function q(sql, params = []) {
    await ensureInitialized();
    const client = await pool.connect();
    try {
      const result = await client.query(sql, params);
      return result.rows;
    } finally {
      client.release();
    }
  }

  function parseStoredState(serialized, owner, field) {
    if (!serialized) return null;
    try {
      return JSON.parse(serialized);
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
      console.warn(`Ignoring invalid persisted ${field} for ${owner}.`);
      return null;
    }
  }

  function toSession(row, achievementIds = []) {
    if (!row) return undefined;
    const owner = row.user_id ? `user ${row.user_id}` : `session ${row.id}`;
    return {
      id: row.id,
      userId: row.user_id ?? null,
      balance: Number(row.user_id ? row.user_balance : row.session_balance),
      createdAt: Number(row.session_created_at),
      blackjack: parseStoredState(
        row.user_id ? row.user_blackjack_state : row.session_blackjack_state,
        owner,
        "blackjack state",
      ),
      poker: parseStoredState(
        row.user_id ? row.user_poker_state : row.session_poker_state,
        owner,
        "video poker state",
      ),
      account: row.user_id ? {
        email: row.email,
        username: row.username ?? null,
        role: row.role || "user",
        displayName: row.display_name,
        bestBalance: Number(row.best_balance ?? 0),
        gamesPlayed: Number(row.games_played ?? 0),
        wins: Number(row.wins ?? 0),
        games: {
          slots: Number(row.slots_played ?? 0),
          blackjack: Number(row.blackjack_played ?? 0),
          roulette: Number(row.roulette_played ?? 0),
          coin: Number(row.coin_played ?? 0),
          dice: Number(row.dice_played ?? 0),
          poker: Number(row.poker_played ?? 0),
          baccarat: Number(row.baccarat_played ?? 0),
          craps: Number(row.craps_played ?? 0),
          threecard: Number(row.threecard_played ?? 0),
        },
        leaderboardOptIn: Boolean(row.leaderboard_opt_in),
        lastDailyRewardDay: row.last_daily_reward_day ?? null,
        country: row.country || "US",
        preferredCurrency: row.preferred_currency ?? null,
        achievements: achievementIds,
      } : null,
    };
  }

  const SELECT_SESSION_SQL = `
    SELECT
      s.id, s.balance AS session_balance, s.created_at AS session_created_at,
      s.blackjack_state AS session_blackjack_state, s.poker_state AS session_poker_state,
      s.user_id,
      u.email, u.username, u.role, u.display_name, u.balance AS user_balance,
      u.best_balance, u.games_played, u.wins, u.slots_played, u.blackjack_played,
      u.roulette_played, u.coin_played, u.dice_played, u.blackjack_state AS user_blackjack_state,
      u.poker_played, u.baccarat_played, u.craps_played, u.threecard_played,
      u.poker_state AS user_poker_state, u.leaderboard_opt_in, u.last_daily_reward_day,
      u.country, u.preferred_currency
    FROM sessions s
    LEFT JOIN accounts u ON u.id = s.user_id
    WHERE s.id = $1
  `;

  async function queryRows(client, sql, params = []) {
    if (client) {
      const result = await client.query(sql, params);
      return result.rows;
    }
    return q(sql, params);
  }

  async function fetchSession(id, client = null) {
    if (!id) return undefined;
    const rows = await queryRows(client, SELECT_SESSION_SQL, [id]);
    const row = rows[0];
    if (!row) return undefined;
    let achievementIds = [];
    if (row.user_id) {
      const achRows = await queryRows(
        client,
        "SELECT achievement_id FROM user_achievements WHERE user_id = $1 ORDER BY unlocked_at, achievement_id",
        [row.user_id],
      );
      achievementIds = achRows.map((a) => a.achievement_id);
    }
    return toSession(row, achievementIds);
  }

  async function fetchSessionForUpdate(id, client) {
    if (!id) return undefined;
    const sessionRows = await queryRows(
      client,
      "SELECT id, user_id FROM sessions WHERE id = $1 FOR UPDATE",
      [id],
    );
    const base = sessionRows[0];
    if (!base) return undefined;
    if (base.user_id) {
      await queryRows(
        client,
        "SELECT id FROM accounts WHERE id = $1 FOR UPDATE",
        [base.user_id],
      );
    }
    return fetchSession(id, client);
  }

  function normalizePaymentMethodRow(row) {
    return {
      ...row,
      isDefault: Boolean(row.isDefault),
      createdAt: Number(row.createdAt),
    };
  }

  function normalizeDemoTxRow(row) {
    return {
      kind: row.kind,
      method: row.method,
      amount: Number(row.amount),
      balanceAfter: Number(row.balanceAfter),
      createdAt: Number(row.createdAt),
    };
  }

  function normalizeWalletLedgerRow(row) {
    return {
      id: Number(row.id),
      referenceCode: row.referenceCode,
      kind: row.kind,
      methodType: row.methodType,
      methodLabel: row.methodLabel,
      amount: Number(row.amount),
      bonusAmount: Number(row.bonusAmount ?? 0),
      currency: row.currency,
      moneyCents: Number(row.moneyCents),
      balanceAfter: Number(row.balanceAfter),
      status: row.status,
      createdAt: Number(row.createdAt),
    };
  }

  const WALLET_LEDGER_SELECT_COLS = `
    id, reference_code AS "referenceCode", kind, method_type AS "methodType", method_label AS "methodLabel",
    amount, bonus_amount AS "bonusAmount", currency, money_cents AS "moneyCents",
    balance_after AS "balanceAfter", status, created_at AS "createdAt"
  `;

  const PAYMENT_METHOD_SELECT_COLS = `
    id, type, brand, label, holder_name AS "holderName", last4, expiry,
    is_default AS "isDefault", created_at AS "createdAt"
  `;

  async function queryWalletTotals(userId, client = null) {
    const rows = await queryRows(
      client,
      `SELECT
        COALESCE(SUM(CASE WHEN kind = 'deposit' THEN amount ELSE 0 END), 0) AS "totalDeposited",
        COALESCE(SUM(CASE WHEN kind = 'deposit' THEN bonus_amount ELSE 0 END), 0) AS "totalBonusEarned",
        COALESCE(SUM(CASE WHEN kind = 'withdrawal' THEN amount ELSE 0 END), 0) AS "totalWithdrawn",
        COALESCE(SUM(CASE WHEN kind = 'deposit' THEN 1 ELSE 0 END), 0) AS "depositCount",
        COALESCE(SUM(CASE WHEN kind = 'withdrawal' THEN 1 ELSE 0 END), 0) AS "withdrawalCount"
      FROM wallet_ledger WHERE user_id = $1`,
      [userId],
    );
    const t = rows[0];
    return {
      totalDeposited: Number(t?.totalDeposited ?? 0),
      totalBonusEarned: Number(t?.totalBonusEarned ?? 0),
      totalWithdrawn: Number(t?.totalWithdrawn ?? 0),
      depositCount: Number(t?.depositCount ?? 0),
      withdrawalCount: Number(t?.withdrawalCount ?? 0),
    };
  }

  const pgStore = {
    _async: true,
    async get(id) {
      return fetchSession(id);
    },
    async getByEmail(email) {
      const rows = await q("SELECT * FROM accounts WHERE LOWER(email) = LOWER($1)", [email]);
      return rows[0] || null;
    },
    async getByIdentifier(identifier) {
      const rows = await q(
        "SELECT * FROM accounts WHERE LOWER(email) = LOWER($1) OR LOWER(username) = LOWER($2)",
        [identifier, identifier]
      );
      return rows[0] || null;
    },
    async create(id, balance, createdAt) {
      await q("INSERT INTO sessions (id, balance, created_at, blackjack_state, user_id, poker_state) VALUES ($1, $2, $3, NULL, NULL, NULL)", [id, balance, createdAt]);
      return this.get(id);
    },
    async register({ anonymousSessionId, sessionId, userId, email, username = null, passwordSalt, passwordHash, displayName, leaderboardOptIn, country = "US", preferredCurrency = null, createdAt }) {
      await ensureInitialized();
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        const anonymous = await fetchSession(anonymousSessionId, client);
        if (!anonymous || anonymous.userId) throw new Error("A guest session is required to create an account.");
        await client.query(
          `INSERT INTO accounts (id, email, username, password_salt, password_hash, display_name, balance, best_balance, leaderboard_opt_in, country, preferred_currency, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $7, $8, $9, $10, $11)`,
          [userId, email, username, passwordSalt, passwordHash, displayName, anonymous.balance, leaderboardOptIn ? 1 : 0, country, preferredCurrency, createdAt]
        );
        await client.query(
          "INSERT INTO sessions (id, balance, created_at, blackjack_state, user_id, poker_state) VALUES ($1, 0, $2, NULL, $3, NULL)",
          [sessionId, createdAt, userId]
        );
        await client.query(
          `INSERT INTO game_receipts (scope_id, request_id, command_type, payload_hash, response_json, balance_after, created_at)
           SELECT $1, request_id, command_type, payload_hash, response_json, balance_after, created_at
           FROM game_receipts WHERE scope_id = $2
           ON CONFLICT (scope_id, request_id) DO NOTHING`,
          [`user:${userId}`, `session:${anonymousSessionId}`]
        );
        await client.query("DELETE FROM game_receipts WHERE scope_id = $1", [`session:${anonymousSessionId}`]);
        await client.query("DELETE FROM sessions WHERE id = $1", [anonymousSessionId]);
        const registered = await fetchSession(sessionId, client);
        await client.query("COMMIT");
        return registered;
      } catch (error) {
        try {
          await client.query("ROLLBACK");
        } catch {}
        throw error;
      } finally {
        client.release();
      }
    },
    async createLoginSession({ currentSessionId, sessionId, userId, country = null, createdAt }) {
      await ensureInitialized();
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        if (country) await client.query("UPDATE accounts SET country = $1 WHERE id = $2", [country, userId]);
        await client.query(
          "INSERT INTO sessions (id, balance, created_at, blackjack_state, user_id, poker_state) VALUES ($1, 0, $2, NULL, $3, NULL)",
          [sessionId, createdAt, userId]
        );
        if (currentSessionId) {
          await client.query("DELETE FROM sessions WHERE id = $1", [currentSessionId]);
        }
        const created = await fetchSession(sessionId, client);
        await client.query("COMMIT");
        return created;
      } catch (error) {
        try {
          await client.query("ROLLBACK");
        } catch {}
        throw error;
      } finally {
        client.release();
      }
    },
    async createGuestAfterLogout({ currentSessionId, sessionId, balance, createdAt }) {
      await ensureInitialized();
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        if (currentSessionId) {
          await client.query("DELETE FROM sessions WHERE id = $1", [currentSessionId]);
        }
        await client.query(
          "INSERT INTO sessions (id, balance, created_at, blackjack_state, user_id, poker_state) VALUES ($1, $2, $3, NULL, NULL, NULL)",
          [sessionId, balance, createdAt]
        );
        const guest = await fetchSession(sessionId, client);
        await client.query("COMMIT");
        return guest;
      } catch (error) {
        try {
          await client.query("ROLLBACK");
        } catch {}
        throw error;
      } finally {
        client.release();
      }
    },
    async resetGuestBalance(id, balance) {
      await ensureInitialized();
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        const session = await fetchSessionForUpdate(id, client);
        if (!session || session.userId) {
          await client.query("ROLLBACK");
          return null;
        }
        await client.query(
          "UPDATE sessions SET balance = $1, blackjack_state = $2, poker_state = $3 WHERE id = $4 AND user_id IS NULL",
          [balance, session.blackjack ? JSON.stringify(session.blackjack) : null, session.poker ? JSON.stringify(session.poker) : null, id]
        );
        const updated = await fetchSession(id, client);
        await client.query("COMMIT");
        return updated;
      } catch (error) {
        try {
          await client.query("ROLLBACK");
        } catch {}
        throw error;
      } finally {
        client.release();
      }
    },
    async update(id, changes) {
      await ensureInitialized();
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        const session = await fetchSessionForUpdate(id, client);
        if (!session) throw new Error("Cannot update a missing player session.");
        const saved = await this.persist(session, changes, client);
        await client.query("COMMIT");
        return saved.session;
      } catch (error) {
        try {
          await client.query("ROLLBACK");
        } catch {}
        throw error;
      } finally {
        client.release();
      }
    },
    async recordGame(id, changes) {
      await ensureInitialized();
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        const session = await fetchSessionForUpdate(id, client);
        if (!session) throw new Error("Cannot update a missing player session.");
        const outcome = await this.persist(session, changes, client);
        await client.query("COMMIT");
        return outcome;
      } catch (error) {
        try {
          await client.query("ROLLBACK");
        } catch {}
        throw error;
      } finally {
        client.release();
      }
    },
    async persist(session, changes, externalClient = null) {
      const { balance, gameResult } = changes;
      const blackjack = Object.hasOwn(changes, "blackjack") ? changes.blackjack : session.blackjack;
      const poker = Object.hasOwn(changes, "poker") ? changes.poker : session.poker;
      const serializedHand = blackjack ? JSON.stringify(blackjack) : null;
      const serializedPokerHand = poker ? JSON.stringify(poker) : null;

      const execute = async (client) => {
        if (!session.userId) {
          const result = await client.query(
            "UPDATE sessions SET balance = $1, blackjack_state = $2, poker_state = $3 WHERE id = $4 AND user_id IS NULL",
            [balance, serializedHand, serializedPokerHand, session.id]
          );
          if (result.rowCount !== 1) throw new Error("Cannot update a missing guest session.");
          return { session: await fetchSession(session.id, client), newAchievements: [] };
        }
        const completed = gameResult ? 1 : 0;
        const isSlots = isSlotGameId(gameResult?.game);
        const result = await client.query(
          `UPDATE accounts SET
            balance = $1, blackjack_state = $2, poker_state = $3,
            best_balance = GREATEST(best_balance, $4),
            games_played = games_played + $5, wins = wins + $6,
            slots_played = slots_played + $7, blackjack_played = blackjack_played + $8,
            roulette_played = roulette_played + $9, coin_played = coin_played + $10,
            dice_played = dice_played + $11, poker_played = poker_played + $12,
            baccarat_played = baccarat_played + $13, craps_played = craps_played + $14,
            threecard_played = threecard_played + $15
          WHERE id = $16`,
          [balance, serializedHand, serializedPokerHand, balance, completed,
           gameResult?.won ? 1 : 0, isSlots ? 1 : 0,
           gameResult?.game === "blackjack" ? 1 : 0,
           gameResult?.game === "roulette" ? 1 : 0,
           gameResult?.game === "coin" ? 1 : 0,
           gameResult?.game === "dice" ? 1 : 0,
           gameResult?.game === "poker" ? 1 : 0,
           gameResult?.game === "baccarat" ? 1 : 0,
           gameResult?.game === "craps" ? 1 : 0,
           gameResult?.game === "threecard" ? 1 : 0,
           session.userId]
        );
        if (result.rowCount !== 1) throw new Error("Cannot update a missing player account.");
        const user = await fetchSession(session.id, client);
        const unlocked = [];
        if (gameResult && user?.account) {
          const g = user.account.games || {};
          const gameTypesPlayed = [
            g.slots, g.blackjack, g.roulette, g.coin, g.dice, g.poker, g.baccarat, g.craps, g.threecard,
          ].filter((count) => Number(count) > 0).length;
          const candidates = [
            [user.account.gamesPlayed >= 1, "first-game"],
            [user.account.gamesPlayed >= 10, "ten-games"],
            [user.account.wins >= 1, "first-win"],
            [gameTypesPlayed >= 3, "game-explorer"],
            [gameResult.patternBonus === true, "pattern-finder"],
          ];
          for (const [eligible, achievementId] of candidates) {
            if (eligible) {
              const inserted = await client.query(
                "INSERT INTO user_achievements (user_id, achievement_id, unlocked_at) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING RETURNING achievement_id",
                [session.userId, achievementId, Date.now()]
              );
              if (inserted.rowCount === 1) {
                unlocked.push(achievementId);
              }
            }
          }
        }
        const finalSession = unlocked.length > 0 ? await fetchSession(session.id, client) : user;
        return { session: finalSession, newAchievements: unlocked };
      };

      if (externalClient) {
        return execute(externalClient);
      }

      await ensureInitialized();
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        const outcome = await execute(client);
        await client.query("COMMIT");
        return outcome;
      } catch (error) {
        try {
          await client.query("ROLLBACK");
        } catch {}
        throw error;
      } finally {
        client.release();
      }
    },
    async getGameReceipt(scopeId, requestId) {
      const rows = await q(
        'SELECT command_type AS "commandType", payload_hash AS "payloadHash", response_json AS "responseJson", balance_after AS "balanceAfter", created_at AS "createdAt" FROM game_receipts WHERE scope_id = $1 AND request_id = $2',
        [scopeId, requestId]
      );
      if (!rows[0]) return null;
      return {
        ...rows[0],
        balanceAfter: Number(rows[0].balanceAfter),
        createdAt: Number(rows[0].createdAt),
        response: JSON.parse(rows[0].responseJson),
      };
    },
    async saveGameReceipt({ scopeId, requestId, commandType, payloadHash, response, createdAt }) {
      await q(
        `INSERT INTO game_receipts (scope_id, request_id, command_type, payload_hash, response_json, balance_after, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (scope_id, request_id) DO NOTHING`,
        [scopeId, requestId, commandType, payloadHash, JSON.stringify(response), response.balance, createdAt]
      );
    },
    async updateProfile(id, { displayName, leaderboardOptIn, country, preferredCurrency }) {
      const session = await this.get(id);
      if (!session?.userId) throw new Error("An account is required to update a profile.");
      const nextCountry = country ?? session.account?.country ?? "US";
      const nextPreferred = preferredCurrency === undefined ? (session.account?.preferredCurrency ?? null) : preferredCurrency;
      await q(
        "UPDATE accounts SET display_name = $1, leaderboard_opt_in = $2, country = $3, preferred_currency = $4 WHERE id = $5",
        [displayName, leaderboardOptIn ? 1 : 0, nextCountry, nextPreferred, session.userId]
      );
      return this.get(id);
    },
    async claimDailyReward(id, { amount, day }) {
      await ensureInitialized();
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        const session = await fetchSessionForUpdate(id, client);
        if (!session?.userId) {
          await client.query("ROLLBACK");
          return { error: "Sign in to claim the daily demo-credit grant." };
        }
        const result = await client.query(
          `UPDATE accounts SET balance = balance + $1, best_balance = GREATEST(best_balance, balance + $1), last_daily_reward_day = $2
           WHERE id = $3 AND (last_daily_reward_day IS NULL OR last_daily_reward_day <> $2)
           RETURNING id`,
          [amount, day, session.userId]
        );
        if (result.rowCount !== 1) {
          await client.query("ROLLBACK");
          return { error: "Today's demo-credit grant has already been claimed." };
        }
        const updated = await fetchSession(id, client);
        await client.query("COMMIT");
        return { session: updated, amount };
      } catch (error) {
        try {
          await client.query("ROLLBACK");
        } catch {}
        throw error;
      } finally {
        client.release();
      }
    },
    async demoWalletHistory(id) {
      const session = await this.get(id);
      if (!session?.userId) throw new Error("Sign in to view the demo wallet.");
      const rows = await q(
        'SELECT kind, method, amount, balance_after AS "balanceAfter", created_at AS "createdAt" FROM demo_wallet_transactions WHERE user_id = $1 ORDER BY id DESC LIMIT 20',
        [session.userId]
      );
      return rows.map(normalizeDemoTxRow);
    },
    async demoWalletTransfer(id, { requestId, kind, method, amount }) {
      await ensureInitialized();
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        const session = await fetchSessionForUpdate(id, client);
        if (!session?.userId) { await client.query("ROLLBACK"); return { error: "Sign in to use the demo wallet." }; }
        const previous = await queryRows(
          client,
          'SELECT kind, method, amount, balance_after AS "balanceAfter", created_at AS "createdAt" FROM demo_wallet_transactions WHERE user_id = $1 AND request_id = $2',
          [session.userId, requestId]
        );
        if (previous[0]) {
          if (previous[0].kind !== kind || previous[0].method !== method || Number(previous[0].amount) !== amount) {
            await client.query("ROLLBACK");
            return { error: "This request ID was already used for a different simulation." };
          }
          await client.query("COMMIT");
          return { balance: session.balance, transaction: normalizeDemoTxRow(previous[0]), duplicate: true };
        }
        if (kind === "withdrawal" && amount > session.balance) {
          await client.query("ROLLBACK");
          return { error: "The simulated withdrawal exceeds your available demo credits." };
        }
        const balance = session.balance + (kind === "deposit" ? amount : -amount);
        if (!Number.isSafeInteger(balance)) { await client.query("ROLLBACK"); return { error: "The demo balance is too large." }; }
        await this.persist(session, { balance }, client);
        await client.query(
          "INSERT INTO demo_wallet_transactions (user_id, request_id, kind, method, amount, balance_after, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7)",
          [session.userId, requestId, kind, method, amount, balance, Date.now()]
        );
        const rows = await queryRows(
          client,
          'SELECT kind, method, amount, balance_after AS "balanceAfter", created_at AS "createdAt" FROM demo_wallet_transactions WHERE user_id = $1 AND request_id = $2',
          [session.userId, requestId]
        );
        await client.query("COMMIT");
        return { balance, transaction: normalizeDemoTxRow(rows[0]), duplicate: false };
      } catch (error) {
        try {
          await client.query("ROLLBACK");
        } catch {}
        throw error;
      } finally {
        client.release();
      }
    },
    async listPaymentMethods(id) {
      const session = await this.get(id);
      if (!session?.userId) throw new Error("Sign in to manage payment methods.");
      const rows = await q(
        `SELECT ${PAYMENT_METHOD_SELECT_COLS} FROM wallet_payment_methods WHERE user_id = $1 ORDER BY is_default DESC, created_at DESC`,
        [session.userId]
      );
      return rows.map(normalizePaymentMethodRow);
    },
    async addPaymentMethod(id, { methodId, type, brand, label, holderName, last4, expiry = null, setDefault = false }) {
      await ensureInitialized();
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        const session = await fetchSession(id, client);
        if (!session?.userId) { await client.query("ROLLBACK"); return { error: "Sign in to link a card or bank account.", status: 401 }; }
        const existing = await queryRows(client, "SELECT id FROM wallet_payment_methods WHERE user_id = $1", [session.userId]);
        if (existing.length >= 10) { await client.query("ROLLBACK"); return { error: "You can save up to 10 payment methods. Remove one first.", status: 409 }; }
        const makeDefault = setDefault || existing.length === 0;
        if (makeDefault) await client.query("UPDATE wallet_payment_methods SET is_default = 0 WHERE user_id = $1", [session.userId]);
        await client.query(
          "INSERT INTO wallet_payment_methods (id, user_id, type, brand, label, holder_name, last4, expiry, is_default, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)",
          [methodId, session.userId, type, brand, label, holderName, last4, expiry, makeDefault ? 1 : 0, Date.now()]
        );
        const methodRows = await queryRows(
          client,
          `SELECT ${PAYMENT_METHOD_SELECT_COLS} FROM wallet_payment_methods WHERE id = $1 AND user_id = $2`,
          [methodId, session.userId]
        );
        const allRows = await queryRows(
          client,
          `SELECT ${PAYMENT_METHOD_SELECT_COLS} FROM wallet_payment_methods WHERE user_id = $1 ORDER BY is_default DESC, created_at DESC`,
          [session.userId]
        );
        await client.query("COMMIT");
        return {
          method: { ...normalizePaymentMethodRow(methodRows[0]), isDefault: makeDefault },
          methods: allRows.map(normalizePaymentMethodRow),
        };
      } catch (error) {
        try {
          await client.query("ROLLBACK");
        } catch {}
        throw error;
      } finally {
        client.release();
      }
    },
    async setDefaultPaymentMethod(id, methodId) {
      await ensureInitialized();
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        const session = await fetchSession(id, client);
        if (!session?.userId) { await client.query("ROLLBACK"); return { error: "Sign in to manage payment methods.", status: 401 }; }
        const found = await queryRows(client, "SELECT id FROM wallet_payment_methods WHERE id = $1 AND user_id = $2", [methodId, session.userId]);
        if (!found[0]) { await client.query("ROLLBACK"); return { error: "Payment method not found.", status: 404 }; }
        await client.query("UPDATE wallet_payment_methods SET is_default = 0 WHERE user_id = $1", [session.userId]);
        await client.query("UPDATE wallet_payment_methods SET is_default = 1 WHERE id = $1 AND user_id = $2", [methodId, session.userId]);
        const allRows = await queryRows(
          client,
          `SELECT ${PAYMENT_METHOD_SELECT_COLS} FROM wallet_payment_methods WHERE user_id = $1 ORDER BY is_default DESC, created_at DESC`,
          [session.userId]
        );
        await client.query("COMMIT");
        return { methods: allRows.map(normalizePaymentMethodRow) };
      } catch (error) {
        try {
          await client.query("ROLLBACK");
        } catch {}
        throw error;
      } finally {
        client.release();
      }
    },
    async deletePaymentMethod(id, methodId) {
      await ensureInitialized();
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        const session = await fetchSession(id, client);
        if (!session?.userId) { await client.query("ROLLBACK"); return { error: "Sign in to manage payment methods.", status: 401 }; }
        const found = await queryRows(client, "SELECT id, is_default FROM wallet_payment_methods WHERE id = $1 AND user_id = $2", [methodId, session.userId]);
        if (!found[0]) { await client.query("ROLLBACK"); return { error: "Payment method not found.", status: 404 }; }
        await client.query("DELETE FROM wallet_payment_methods WHERE id = $1 AND user_id = $2", [methodId, session.userId]);
        const remaining = await queryRows(client, "SELECT id FROM wallet_payment_methods WHERE user_id = $1 ORDER BY is_default DESC, created_at DESC", [session.userId]);
        if (found[0].is_default && remaining.length > 0) {
          await client.query("UPDATE wallet_payment_methods SET is_default = 1 WHERE id = $1 AND user_id = $2", [remaining[0].id, session.userId]);
        }
        const allRows = await queryRows(
          client,
          `SELECT ${PAYMENT_METHOD_SELECT_COLS} FROM wallet_payment_methods WHERE user_id = $1 ORDER BY is_default DESC, created_at DESC`,
          [session.userId]
        );
        await client.query("COMMIT");
        return { methods: allRows.map(normalizePaymentMethodRow) };
      } catch (error) {
        try {
          await client.query("ROLLBACK");
        } catch {}
        throw error;
      } finally {
        client.release();
      }
    },
    async walletSummary(id) {
      const session = await this.get(id);
      if (!session?.userId) throw new Error("Sign in to view your wallet.");
      const methods = await this.listPaymentMethods(id);
      const ledgerRows = (
        await q(
          `SELECT ${WALLET_LEDGER_SELECT_COLS} FROM wallet_ledger WHERE user_id = $1 ORDER BY id DESC LIMIT 40`,
          [session.userId]
        )
      ).map(normalizeWalletLedgerRow);
      const legacyRows = (
        await q(
          'SELECT kind, method, amount, balance_after AS "balanceAfter", created_at AS "createdAt" FROM demo_wallet_transactions WHERE user_id = $1 ORDER BY id DESC LIMIT 20',
          [session.userId]
        )
      ).map((row, idx) => ({
        id: `legacy-${idx}-${Number(row.createdAt)}`,
        referenceCode: "DEMO-HIST",
        kind: row.kind,
        methodType: row.method === "bank" ? "bank" : "paypal",
        methodLabel: row.method === "bank" ? "Bank Transfer" : "PayPal",
        amount: Number(row.amount),
        bonusAmount: 0,
        currency: "USD",
        moneyCents: Number(row.amount) * 25,
        balanceAfter: Number(row.balanceAfter),
        status: "completed",
        createdAt: Number(row.createdAt),
      }));
      const transactions = [...ledgerRows, ...legacyRows]
        .sort((a, b) => Number(b.createdAt) - Number(a.createdAt))
        .slice(0, 40);
      const totals = await queryWalletTotals(session.userId);
      return {
        balance: session.balance,
        methods,
        transactions,
        totals,
      };
    },
    async walletTransfer(id, { requestId, referenceCode, kind, methodId = null, methodType, methodLabel, amount, currency = "USD" }) {
      await ensureInitialized();
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        const session = await fetchSessionForUpdate(id, client);
        if (!session?.userId) { await client.query("ROLLBACK"); return { error: "Sign in to use the Cashier Wallet.", status: 401 }; }
        const previous = await queryRows(
          client,
          `SELECT ${WALLET_LEDGER_SELECT_COLS} FROM wallet_ledger WHERE user_id = $1 AND request_id = $2`,
          [session.userId, requestId]
        );
        if (previous[0]) {
          if (previous[0].kind !== kind || Number(previous[0].amount) !== amount) {
            await client.query("ROLLBACK");
            return { error: "This request ID was already used for a different transfer.", status: 409 };
          }
          const totals = await queryWalletTotals(session.userId, client);
          await client.query("COMMIT");
          return { balance: session.balance, transaction: normalizeWalletLedgerRow(previous[0]), totals, duplicate: true };
        }
        let resolvedType = methodType;
        let resolvedLabel = methodLabel;
        if (methodId) {
          const savedMethod = await queryRows(client, "SELECT type, brand, last4 FROM wallet_payment_methods WHERE id = $1 AND user_id = $2", [methodId, session.userId]);
          if (!savedMethod[0]) { await client.query("ROLLBACK"); return { error: "Selected card or bank account was not found.", status: 404 }; }
          resolvedType = savedMethod[0].type;
          resolvedLabel = savedMethod[0].type === "paypal"
            ? `${savedMethod[0].brand} (${savedMethod[0].last4})`
            : `${savedMethod[0].brand} •••• ${savedMethod[0].last4}`;
        }
        let bonusAmount = 0;
        if (kind === "deposit") {
          if (amount >= 5000) bonusAmount = Math.round(amount * 0.15);
          else if (amount >= 2000) bonusAmount = Math.round(amount * 0.10);
          else if (amount >= 500) bonusAmount = Math.round(amount * 0.05);
        } else if (amount > session.balance) {
          await client.query("ROLLBACK");
          return { error: "Withdrawal exceeds your available balance.", status: 409 };
        }
        const delta = kind === "deposit" ? amount + bonusAmount : -amount;
        const balance = session.balance + delta;
        if (!Number.isSafeInteger(balance) || balance < 0) {
          await client.query("ROLLBACK");
          return { error: "The resulting wallet balance is invalid.", status: 409 };
        }
        const normalizedCurrency = currency === "MXN" ? "MXN" : "USD";
        const moneyCents = normalizedCurrency === "MXN" ? amount * 500 : amount * 25;
        await this.persist(session, { balance }, client);
        await client.query(
          `INSERT INTO wallet_ledger (user_id, request_id, reference_code, kind, method_type, method_label, amount, bonus_amount, currency, money_cents, balance_after, status, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'completed', $12)`,
          [session.userId, requestId, referenceCode, kind, resolvedType, resolvedLabel, amount, bonusAmount, normalizedCurrency, moneyCents, balance, Date.now()]
        );
        const rows = await queryRows(
          client,
          `SELECT ${WALLET_LEDGER_SELECT_COLS} FROM wallet_ledger WHERE user_id = $1 AND request_id = $2`,
          [session.userId, requestId]
        );
        const totals = await queryWalletTotals(session.userId, client);
        await client.query("COMMIT");
        return {
          balance,
          transaction: normalizeWalletLedgerRow(rows[0]),
          totals,
          duplicate: false,
        };
      } catch (error) {
        try {
          await client.query("ROLLBACK");
        } catch {}
        throw error;
      } finally {
        client.release();
      }
    },
    async walletTotals(userId) {
      return queryWalletTotals(userId);
    },
    async leaderboard(limit = 10) {
      const rows = await q(
        'SELECT display_name AS "displayName", best_balance AS "bestBalance" FROM accounts WHERE leaderboard_opt_in = 1 ORDER BY best_balance DESC, display_name ASC LIMIT $1',
        [limit]
      );
      return rows.map((row) => ({
        displayName: row.displayName,
        bestBalance: Number(row.bestBalance),
      }));
    },
    async adminUsers(search = "") {
      const normalized = String(search).trim().toLowerCase().replaceAll("\\", "\\\\").replaceAll("%", "\\%").replaceAll("_", "\\_");
      const pattern = `%${normalized}%`;
      const rows = await q(
        `SELECT id, email, username, role, display_name AS "displayName", balance, best_balance AS "bestBalance", games_played AS "gamesPlayed", wins, leaderboard_opt_in AS "leaderboardOptIn", created_at AS "createdAt" FROM accounts WHERE LOWER(email) LIKE $1 ESCAPE '\\' OR LOWER(COALESCE(username, '')) LIKE $2 ESCAPE '\\' OR LOWER(display_name) LIKE $3 ESCAPE '\\' ORDER BY display_name ASC LIMIT 50`,
        [pattern, pattern, pattern]
      );
      return rows.map((row) => ({
        ...row,
        balance: Number(row.balance),
        bestBalance: Number(row.bestBalance),
        gamesPlayed: Number(row.gamesPlayed),
        wins: Number(row.wins),
        leaderboardOptIn: Boolean(row.leaderboardOptIn),
        createdAt: Number(row.createdAt),
      }));
    },
    async listAdminCreditAdjustments(limit = 25) {
      const rows = await q(
        `SELECT a.id, u.email, u.username, u.display_name AS "displayName", a.amount, a.balance_before AS "balanceBefore", a.balance_after AS "balanceAfter", a.note, a.created_at AS "createdAt" FROM admin_credit_adjustments a JOIN accounts u ON u.id = a.user_id ORDER BY a.id DESC LIMIT $1`,
        [limit]
      );
      return rows.map((row) => ({
        ...row,
        id: Number(row.id),
        amount: Number(row.amount),
        balanceBefore: Number(row.balanceBefore),
        balanceAfter: Number(row.balanceAfter),
        createdAt: Number(row.createdAt),
      }));
    },
    async aggregateGameStats() {
      const rows = await q(
        `SELECT
          COUNT(*) AS "totalAccounts",
          COALESCE(SUM(games_played), 0) AS "totalGamesPlayed",
          COALESCE(SUM(wins), 0) AS "totalWins",
          COALESCE(SUM(slots_played), 0) AS slots,
          COALESCE(SUM(blackjack_played), 0) AS blackjack,
          COALESCE(SUM(baccarat_played), 0) AS baccarat,
          COALESCE(SUM(poker_played), 0) AS poker,
          COALESCE(SUM(threecard_played), 0) AS threecard,
          COALESCE(SUM(roulette_played), 0) AS roulette,
          COALESCE(SUM(craps_played), 0) AS craps,
          COALESCE(SUM(coin_played), 0) AS coin,
          COALESCE(SUM(dice_played), 0) AS dice
        FROM accounts`
      );
      const row = rows[0];
      const totalGamesPlayed = Number(row?.totalGamesPlayed ?? 0);
      const totalWins = Number(row?.totalWins ?? 0);
      return {
        totalAccounts: Number(row?.totalAccounts ?? 0),
        totalGamesPlayed,
        totalWins,
        winRate: totalGamesPlayed > 0 ? totalWins / totalGamesPlayed : 0,
        byGame: {
          slots: Number(row?.slots ?? 0),
          blackjack: Number(row?.blackjack ?? 0),
          baccarat: Number(row?.baccarat ?? 0),
          poker: Number(row?.poker ?? 0),
          threecard: Number(row?.threecard ?? 0),
          roulette: Number(row?.roulette ?? 0),
          craps: Number(row?.craps ?? 0),
          coin: Number(row?.coin ?? 0),
          dice: Number(row?.dice ?? 0),
        },
      };
    },
    async adminAddUserCredits({ email, identifier, amount, note = null }) {
      await ensureInitialized();
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        const lookup = String(identifier ?? email ?? "").trim().toLowerCase();
        const rows = await queryRows(
          client,
          'SELECT id, email, username, display_name AS "displayName", balance FROM accounts WHERE LOWER(email) = $1 OR LOWER(username) = $1 FOR UPDATE',
          [lookup]
        );
        const user = rows[0];
        if (!user) {
          await client.query("ROLLBACK");
          return { error: identifier !== undefined ? "No user account matches that username or email." : "No user account matches that email." };
        }
        const currentBalance = Number(user.balance);
        const balanceAfter = currentBalance + amount;
        if (!Number.isSafeInteger(balanceAfter) || balanceAfter > 9_000_000_000_000_000) {
          await client.query("ROLLBACK");
          return { error: "The resulting balance is too large." };
        }
        await client.query("UPDATE accounts SET balance = $1, best_balance = GREATEST(best_balance, $1) WHERE id = $2", [balanceAfter, user.id]);
        await client.query(
          "INSERT INTO admin_credit_adjustments (user_id, amount, balance_before, balance_after, note, created_at) VALUES ($1, $2, $3, $4, $5, $6)",
          [user.id, amount, currentBalance, balanceAfter, note, Date.now()]
        );
        await client.query("COMMIT");
        return {
          email: user.email,
          displayName: user.displayName,
          balanceBefore: currentBalance,
          amount,
          balanceAfter,
        };
      } catch (error) {
        try {
          await client.query("ROLLBACK");
        } catch {}
        throw error;
      } finally {
        client.release();
      }
    },
    async aggregateWalletCredits() {
      const rows = await q(
        `SELECT
          COALESCE((SELECT SUM(balance) FROM sessions WHERE user_id IS NULL), 0)
          + COALESCE((SELECT SUM(balance) FROM accounts), 0) AS total`
      );
      return Number(rows[0]?.total ?? 0);
    },
    async countMalformedJsonRows() {
      const checks = [
        ["sessions", "blackjack_state"],
        ["sessions", "poker_state"],
        ["accounts", "blackjack_state"],
        ["accounts", "poker_state"],
      ];
      let invalid = 0;
      for (const [table, col] of checks) {
        const rows = await q(
          `SELECT ${col}::text AS raw_val FROM ${table} WHERE ${col} IS NOT NULL LIMIT 10000`
        );
        for (const row of rows) {
          try {
            JSON.parse(row.raw_val);
          } catch {
            invalid += 1;
          }
        }
      }
      return invalid;
    },
    async databaseHealth() {
      let integrity = "unknown";
      let foreignKeysEnabled = true;
      let foreignKeyViolations = 0;
      let malformedState = 0;
      let journalMode = "postgres";
      try {
        const integrityRows = await q("SELECT 1 AS ok");
        integrity = integrityRows[0]?.ok === 1 ? "ok" : "error";
      } catch {
        integrity = "error";
      }
      try {
        malformedState = await this.countMalformedJsonRows();
      } catch {
        malformedState = -1;
      }
      return {
        ok: integrity === "ok" && malformedState === 0,
        driver: "postgres",
        integrity,
        journalMode,
        foreignKeysEnabled,
        foreignKeyViolations,
        malformedState,
      };
    },
    async aggregateGameExposure() {
      const sessions = await q("SELECT balance, blackjack_state, poker_state FROM sessions WHERE user_id IS NULL");
      const accounts = await q("SELECT balance, blackjack_state, poker_state FROM accounts");
      const exposures = [...sessions, ...accounts];
      let blackjackPayoutExposure = 0;
      let videoPokerPayoutExposure = 0;
      for (const row of exposures) {
        if (row.blackjack_state) {
          try {
            const hand = JSON.parse(row.blackjack_state);
            if (!hand) continue;
            const stakes = Array.isArray(hand.hands)
              ? hand.hands.reduce((total, playerHand) => total + (playerHand.status === "playing" || playerHand.status === "stood" ? playerHand.bet : 0), 0)
              : hand.status === "playing" ? hand.bet : 0;
            blackjackPayoutExposure += stakes * 2;
          } catch { continue; }
        }
        if (row.poker_state) {
          try {
            const poker = JSON.parse(row.poker_state);
            if (poker?.status === "draw") videoPokerPayoutExposure += poker.bet * 250;
          } catch { continue; }
        }
      }
      const walletCredits = await this.aggregateWalletCredits();
      return {
        walletCredits,
        blackjackPayoutExposure,
        videoPokerPayoutExposure,
        maximumUnsettledPayout: blackjackPayoutExposure + videoPokerPayoutExposure,
      };
    },
    async getHealthDiagnostics() {
      const diagnostics = {
        driver: "postgres",
        connectivity: false,
        pool: null,
        integrity: null,
        foreignKeys: null,
        malformedSessions: null,
        ledgerInvariant: null,
        replicaLagMs: null,
      };
      try {
        const start = Date.now();
        await q("SELECT 1 AS ok");
        diagnostics.connectivity = true;
        diagnostics.responseTimeMs = Date.now() - start;
      } catch (error) {
        diagnostics.connectivityError = error.message;
        return diagnostics;
      }
      try {
        const rows = await q("SELECT pg_size_pretty(pg_database_size(current_database())) AS db_size");
        diagnostics.databaseSize = rows[0]?.db_size ?? null;
      } catch {}
      try {
        const poolStats = {
          totalCount: pool.totalCount,
          idleCount: pool.idleCount,
          waitingCount: pool.waitingCount,
        };
        diagnostics.pool = poolStats;
      } catch {}
      try {
        const integrityRows = await q("SELECT to_regclass('pg_class') IS NOT NULL AS catalog_ok");
        diagnostics.integrity = Boolean(integrityRows[0]?.catalog_ok);
      } catch (error) {
        diagnostics.integrityError = error.message;
      }
      diagnostics.foreignKeys = true;
      try {
        diagnostics.malformedSessions = await this.countMalformedJsonRows();
      } catch (error) {
        diagnostics.malformedSessionsError = error.message;
      }
      try {
        const zeroSum = await q(
          `SELECT COUNT(*) AS violations FROM financial_transactions ft
           WHERE NOT EXISTS (
             SELECT 1 FROM ledger_entries le WHERE le.transaction_id = ft.id
             GROUP BY le.transaction_id HAVING SUM(CASE WHEN le.kind = 'credit' THEN le.amount_cents ELSE -le.amount_cents END) = ft.amount_cents + ft.fee_cents
           )`
        );
        diagnostics.ledgerInvariant = { violations: Number(zeroSum[0]?.violations ?? 0) };
      } catch {
        diagnostics.ledgerInvariant = { violations: null, note: "ledger tables not yet populated" };
      }
      diagnostics.ok = diagnostics.connectivity && diagnostics.integrity !== false && (diagnostics.malformedSessions ?? 0) === 0;
      return diagnostics;
    },
    async loadOperatorControls() {
      const configRows = await q("SELECT key, value_json FROM operator_config");
      const dealRows = await q(
        "SELECT id, title, bonus_credits, description, active, created_at FROM operator_deals ORDER BY created_at DESC, id DESC",
      );
      const ticketRows = await q(
        "SELECT id, email, subject, message, status, response, created_at, updated_at FROM support_tickets ORDER BY created_at DESC, id DESC",
      );
      return {
        configRows,
        deals: dealRows.map((r) => ({
          id: r.id,
          title: r.title,
          bonusCredits: Number(r.bonus_credits) || 0,
          description: r.description || "",
          active: Boolean(r.active),
          createdAt: new Date(Number(r.created_at) || Date.now()).toISOString(),
        })),
        tickets: ticketRows.map((r) => {
          const createdIso = new Date(Number(r.created_at) || Date.now()).toISOString();
          const updatedIso = r.updated_at ? new Date(Number(r.updated_at)).toISOString() : createdIso;
          return {
            id: r.id,
            email: r.email || "",
            subject: r.subject,
            message: r.message,
            status: r.status || "pending",
            response: r.response || "",
            createdAt: createdIso,
            updatedAt: updatedIso,
          };
        }),
      };
    },
    async saveOperatorConfigKey(key, valueJson, updatedAtMs = Date.now()) {
      await q(
        `INSERT INTO operator_config (key, value_json, updated_at)
         VALUES ($1, $2, $3)
         ON CONFLICT (key) DO UPDATE SET value_json = EXCLUDED.value_json, updated_at = EXCLUDED.updated_at`,
        [key, valueJson, updatedAtMs],
      );
    },
    async upsertOperatorDeal(deal) {
      const createdAtMs = Date.parse(deal.createdAt) || Date.now();
      await q(
        `INSERT INTO operator_deals (id, title, bonus_credits, description, active, created_at)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (id) DO UPDATE SET
           title = EXCLUDED.title,
           bonus_credits = EXCLUDED.bonus_credits,
           description = EXCLUDED.description,
           active = EXCLUDED.active`,
        [deal.id, deal.title, deal.bonusCredits, deal.description, deal.active ? 1 : 0, createdAtMs],
      );
    },
    async upsertSupportTicket(ticket) {
      const createdAtMs = Date.parse(ticket.createdAt) || Date.now();
      const updatedAtMs = Date.parse(ticket.updatedAt) || createdAtMs;
      await q(
        `INSERT INTO support_tickets (id, email, subject, message, status, response, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         ON CONFLICT (id) DO UPDATE SET
           status = EXCLUDED.status,
           response = EXCLUDED.response,
           updated_at = EXCLUDED.updated_at`,
        [ticket.id, ticket.email, ticket.subject, ticket.message, ticket.status, ticket.response, createdAtMs, updatedAtMs],
      );
    },
    async clearOperatorControls() {
      await q("DELETE FROM operator_config");
      await q("DELETE FROM operator_deals");
      await q("DELETE FROM support_tickets");
    },
    async recordSpin({
      scopeId,
      gameId,
      bet,
      payout,
      balanceAfter,
      grid,
      winLines,
      bonusState,
      frozenWilds,
      freeSpinsLeft,
      idempotencyKey,
      createdAt = Date.now(),
    }) {
      const spinId = randomUUID();
      await q(
        `INSERT INTO slot_spins (
          id, scope_id, game_id, bet, payout, balance_after,
          grid_json, win_lines_json, bonus_state_json, frozen_wilds_json,
          free_spins_left, idempotency_key, created_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
        [
          spinId,
          scopeId,
          gameId,
          bet,
          payout,
          balanceAfter,
          JSON.stringify(grid),
          JSON.stringify(winLines),
          bonusState ? JSON.stringify(bonusState) : null,
          frozenWilds ? JSON.stringify(frozenWilds) : null,
          freeSpinsLeft ?? 0,
          idempotencyKey ?? null,
          createdAt,
        ],
      );
      return {
        spinId,
        scopeId,
        gameId,
        bet,
        payout,
        balanceAfter,
        grid,
        winLines,
        bonusState,
        frozenWilds,
        freeSpinsLeft: freeSpinsLeft ?? 0,
        idempotencyKey,
        createdAt,
      };
    },
    async listSlotSpins(scopeId, limit = 50) {
      const rows = await q(
        `SELECT id, scope_id, game_id, bet, payout, balance_after,
                grid_json, win_lines_json, bonus_state_json, frozen_wilds_json,
                free_spins_left, idempotency_key, created_at
         FROM slot_spins
         WHERE scope_id = $1
         ORDER BY created_at DESC
         LIMIT $2`,
        [scopeId, Math.min(limit, 500)],
      );
      return rows.map((row) => ({
        id: row.id,
        scopeId: row.scope_id,
        gameId: row.game_id,
        bet: Number(row.bet),
        payout: Number(row.payout),
        balanceAfter: Number(row.balance_after),
        grid: JSON.parse(row.grid_json),
        winLines: JSON.parse(row.win_lines_json),
        bonusState: row.bonus_state_json ? JSON.parse(row.bonus_state_json) : null,
        frozenWilds: row.frozen_wilds_json ? JSON.parse(row.frozen_wilds_json) : null,
        freeSpinsLeft: Number(row.free_spins_left),
        idempotencyKey: row.idempotency_key,
        createdAt: Number(row.created_at),
      }));
    },
    async getSlotSpinByIdempotency(scopeId, idempotencyKey) {
      const rows = await q(
        `SELECT id, scope_id, game_id, bet, payout, balance_after,
                grid_json, win_lines_json, bonus_state_json, frozen_wilds_json,
                free_spins_left, idempotency_key, created_at
         FROM slot_spins
         WHERE scope_id = $1 AND idempotency_key = $2
         LIMIT 1`,
        [scopeId, idempotencyKey],
      );
      const row = rows[0];
      if (!row) return null;
      return {
        spinId: row.id,
        scopeId: row.scope_id,
        gameId: row.game_id,
        bet: Number(row.bet),
        payout: Number(row.payout),
        balanceAfter: Number(row.balance_after),
        grid: JSON.parse(row.grid_json),
        winLines: JSON.parse(row.win_lines_json),
        bonusState: row.bonus_state_json ? JSON.parse(row.bonus_state_json) : null,
        frozenWilds: row.frozen_wilds_json ? JSON.parse(row.frozen_wilds_json) : null,
        freeSpinsLeft: Number(row.free_spins_left),
        idempotencyKey: row.idempotency_key,
        createdAt: Number(row.created_at),
      };
    },
    async getSlotSession(scopeId) {
      const rows = await q(
        `SELECT scope_id, game_id, active_game_id, free_spins_left,
                frozen_wilds_json, pending_win, updated_at
         FROM slot_sessions
         WHERE scope_id = $1`,
        [scopeId],
      );
      const row = rows[0];
      if (!row) return null;
      return {
        scopeId: row.scope_id,
        gameId: row.game_id,
        activeGameId: row.active_game_id,
        freeSpinsLeft: Number(row.free_spins_left),
        frozenWilds: row.frozen_wilds_json ? JSON.parse(row.frozen_wilds_json) : null,
        pendingWin: Number(row.pending_win),
        updatedAt: Number(row.updated_at),
      };
    },
    async saveSlotSession({
      scopeId,
      gameId,
      activeGameId,
      freeSpinsLeft,
      frozenWilds,
      pendingWin,
      updatedAt = Date.now(),
    }) {
      await q(
        `INSERT INTO slot_sessions (
          scope_id, game_id, active_game_id, free_spins_left,
          frozen_wilds_json, pending_win, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7)
        ON CONFLICT (scope_id) DO UPDATE SET
          game_id = EXCLUDED.game_id,
          active_game_id = EXCLUDED.active_game_id,
          free_spins_left = EXCLUDED.free_spins_left,
          frozen_wilds_json = EXCLUDED.frozen_wilds_json,
          pending_win = EXCLUDED.pending_win,
          updated_at = EXCLUDED.updated_at`,
        [
          scopeId,
          gameId ?? null,
          activeGameId ?? null,
          freeSpinsLeft ?? 0,
          frozenWilds ? JSON.stringify(frozenWilds) : null,
          pendingWin ?? 0,
          updatedAt,
        ],
      );
      return this.getSlotSession(scopeId);
    },
    async close() {
      await pool.end();
    },
  };

  if (!allowInternalFallback) {
    return pgStore;
  }

  return new Proxy(pgStore, {
    get(target, prop) {
      if (prop === "db") return fallbackStore?.db;
      if (prop === "_async") return true;
      if (prop === "close") {
        return async () => {
          if (fallbackStore) {
            fallbackStore.close();
            return;
          }
          await pool.end().catch(() => {});
        };
      }
      const pgMethod = target[prop];
      if (typeof pgMethod !== "function") return pgMethod;
      return async (...args) => {
        if (fallbackStore) {
          return fallbackStore[prop](...args);
        }
        try {
          await ensureInitialized();
        } catch (error) {
          if (!initialized && isUnreachableNetworkError(error)) {
            const sqliteFallback = activateSqliteFallback(error);
            return sqliteFallback[prop](...args);
          }
          throw error;
        }
        return pgMethod.apply(target, args);
      };
    },
  });
}

/* ============================================================================
   Session store factory (auto-detect)
   ============================================================================ */

export function createSessionStore(database) {
  // Explicit database argument: synchronous SQLite store (used by tests)
  if (database) {
    return createSqliteStore(database);
  }
  // Auto-detect: PostgreSQL when DATABASE_URL is configured, otherwise SQLite.
  // Private *.railway.internal URLs are only reachable inside Railway's VPC,
  // so in AI Studio previews (APPLET_ID) or when DNS cannot resolve them we
  // fall back cleanly to the local SQLite store.
  if (process.env.DATABASE_URL) {
    const internalRailway = isPrivateRailwayDatabaseUrl(process.env.DATABASE_URL);
    if (internalRailway && process.env.APPLET_ID) {
      console.warn(
        `Private Railway DATABASE_URL (${parseDatabaseHost(process.env.DATABASE_URL)}) is not reachable in AI Studio preview; using local SQLite store.`,
      );
      return createSqliteStore(openDatabase());
    }
    return createPostgresSessionStore(process.env.DATABASE_URL, {
      allowInternalFallback: internalRailway,
    });
  }
  return createSqliteStore(openDatabase());
}

export function createPostgresStore(databaseUrl) {
  return createPostgresSessionStore(databaseUrl);
}

export const sessionStore = createSessionStore();
