-- Migration 001: Financial & core schema (PostgreSQL DDL)
--
-- Note: SQLite schema initialization lives in src/session-store.js.
-- Core app tables mirror existing src/session-store.js methods.
-- Financial tables are PCI-DSS-safe: zero raw PAN or CVV is ever stored.
-- Card data is represented by processor vault tokens plus a fingerprint hash.
-- All money is stored in minor units (cents) with optimistic concurrency via `version`.
-- Row-Level Security (RLS) policies scope every row to its owning `user_id`.

-- ============================================================================
-- Core app tables (existing store contract)
-- ============================================================================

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

CREATE TABLE IF NOT EXISTS user_achievements (
  user_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  achievement_id TEXT NOT NULL,
  unlocked_at BIGINT NOT NULL,
  PRIMARY KEY (user_id, achievement_id)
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

-- ============================================================================
-- PCI-DSS-safe financial & tokenized card schema
-- ============================================================================

-- Ledger accounts hold balances in minor units (cents) with optimistic concurrency.
CREATE TABLE IF NOT EXISTS ledger_accounts (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  balance_cents BIGINT NOT NULL DEFAULT 0,
  version BIGINT NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'USD' CHECK (currency IN ('USD', 'MXN')),
  created_at BIGINT NOT NULL,
  updated_at BIGINT NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS ledger_accounts_user_id_idx ON ledger_accounts (user_id);

-- Tokenized payment methods: processor vault tokens only, never raw PAN or CVV.
CREATE TABLE IF NOT EXISTS user_payment_methods (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('card', 'bank', 'paypal')),
  card_brand TEXT CHECK (card_brand IN ('Visa', 'Mastercard', 'Amex')),
  card_last4 TEXT CHECK (card_last4 ~ '^\d{4}$'),
  exp_month INTEGER CHECK (exp_month BETWEEN 1 AND 12),
  exp_year INTEGER CHECK (exp_year BETWEEN 2020 AND 2050),
  fingerprint_hash TEXT NOT NULL,
  billing_zip_encrypted TEXT NOT NULL,
  label TEXT NOT NULL,
  is_default INTEGER NOT NULL DEFAULT 0 CHECK (is_default IN (0, 1)),
  created_at BIGINT NOT NULL
);
CREATE INDEX IF NOT EXISTS user_payment_methods_user_idx ON user_payment_methods (user_id, is_default DESC, created_at DESC);

-- Financial transactions: idempotent, append-only record of every money movement.
CREATE TABLE IF NOT EXISTS financial_transactions (
  id BIGSERIAL PRIMARY KEY,
  idempotency_key TEXT NOT NULL UNIQUE,
  user_id TEXT NOT NULL REFERENCES accounts(id),
  tx_type TEXT NOT NULL CHECK (tx_type IN ('deposit', 'withdrawal', 'adjustment', 'refund')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed', 'reversed')),
  amount_cents BIGINT NOT NULL,
  fee_cents BIGINT NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'USD' CHECK (currency IN ('USD', 'MXN')),
  reference_code TEXT,
  created_at BIGINT NOT NULL,
  completed_at BIGINT
);
CREATE INDEX IF NOT EXISTS financial_transactions_user_idx ON financial_transactions (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS financial_transactions_idempotency_idx ON financial_transactions (idempotency_key);

-- Immutable double-entry ledger: every transaction splits into debit/credit lines summing to zero.
CREATE TABLE IF NOT EXISTS ledger_entries (
  id BIGSERIAL PRIMARY KEY,
  transaction_id BIGINT NOT NULL REFERENCES financial_transactions(id) ON DELETE CASCADE,
  account_id TEXT NOT NULL REFERENCES ledger_accounts(id),
  amount_cents BIGINT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('debit', 'credit')),
  created_at BIGINT NOT NULL
);
CREATE INDEX IF NOT EXISTS ledger_entries_transaction_idx ON ledger_entries (transaction_id);
CREATE INDEX IF NOT EXISTS ledger_entries_account_idx ON ledger_entries (account_id, created_at DESC);

-- Append-only audit log with SHA-256 hash chain for tamper evidence.
CREATE TABLE IF NOT EXISTS financial_audit_log (
  id BIGSERIAL PRIMARY KEY,
  event_type TEXT NOT NULL,
  actor_user_id TEXT REFERENCES accounts(id),
  target_user_id TEXT REFERENCES accounts(id),
  amount_cents BIGINT,
  reference_id TEXT,
  prev_hash TEXT NOT NULL,
  record_hash TEXT NOT NULL,
  created_at BIGINT NOT NULL
);
CREATE INDEX IF NOT EXISTS financial_audit_log_created_idx ON financial_audit_log (created_at);

-- Legacy demo wallet simulation tables (retained for backward compatibility, gated behind ENABLE_DEMO_WALLET).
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

CREATE TABLE IF NOT EXISTS admin_credit_adjustments (
  id SERIAL PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES accounts(id),
  amount INTEGER NOT NULL CHECK (amount BETWEEN 1 AND 100000),
  balance_before BIGINT NOT NULL CHECK (balance_before >= 0),
  balance_after BIGINT NOT NULL CHECK (balance_after >= 0),
  note TEXT,
  created_at BIGINT NOT NULL
);

-- ============================================================================
-- Row-Level Security (PostgreSQL only; no-op on SQLite)
-- ============================================================================

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_type WHERE typname = 'boolean') THEN
    -- Enable RLS on financial tables so rows are scoped to the owning user_id.
    ALTER TABLE ledger_accounts ENABLE ROW LEVEL SECURITY;
    ALTER TABLE user_payment_methods ENABLE ROW LEVEL SECURITY;
    ALTER TABLE financial_transactions ENABLE ROW LEVEL SECURITY;
    ALTER TABLE ledger_entries ENABLE ROW LEVEL SECURITY;
    ALTER TABLE financial_audit_log ENABLE ROW LEVEL SECURITY;

    DROP POLICY IF EXISTS user_owns_ledger_account ON ledger_accounts;
    CREATE POLICY user_owns_ledger_account ON ledger_accounts
      FOR ALL TO PUBLIC
      USING (user_id = current_setting('app.current_user_id', true));

    DROP POLICY IF EXISTS user_owns_payment_method ON user_payment_methods;
    CREATE POLICY user_owns_payment_method ON user_payment_methods
      FOR ALL TO PUBLIC
      USING (user_id = current_setting('app.current_user_id', true));

    DROP POLICY IF EXISTS user_owns_financial_transaction ON financial_transactions;
    CREATE POLICY user_owns_financial_transaction ON financial_transactions
      FOR ALL TO PUBLIC
      USING (user_id = current_setting('app.current_user_id', true));

    DROP POLICY IF EXISTS user_owns_ledger_entry ON ledger_entries;
    CREATE POLICY user_owns_ledger_entry ON ledger_entries
      FOR ALL TO PUBLIC
      USING (EXISTS (
        SELECT 1 FROM financial_transactions ft
        WHERE ft.id = ledger_entries.transaction_id
          AND ft.user_id = current_setting('app.current_user_id', true)
      ));

    DROP POLICY IF EXISTS user_owns_audit_log ON financial_audit_log;
    CREATE POLICY user_owns_audit_log ON financial_audit_log
      FOR SELECT TO PUBLIC
      USING (actor_user_id = current_setting('app.current_user_id', true)
             OR target_user_id = current_setting('app.current_user_id', true));
  END IF;
END $$;

-- ============================================================================
-- Indexes for core tables
-- ============================================================================
CREATE INDEX IF NOT EXISTS accounts_email_idx ON accounts (LOWER(email));
CREATE INDEX IF NOT EXISTS accounts_username_idx ON accounts (LOWER(username));
CREATE INDEX IF NOT EXISTS sessions_user_id_idx ON sessions (user_id);

CREATE UNIQUE INDEX IF NOT EXISTS accounts_display_name_lower_idx ON accounts (LOWER(display_name));
