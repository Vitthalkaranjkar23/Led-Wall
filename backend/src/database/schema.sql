-- ============================================================
-- HIGH-THROUGHPUT WALLET SYSTEM — FULL SCHEMA
-- ============================================================

-- USERS
CREATE TABLE IF NOT EXISTS users (
  id            BIGSERIAL PRIMARY KEY,
  name          VARCHAR(100)  NOT NULL,
  email         VARCHAR(255)  UNIQUE NOT NULL,
  password      VARCHAR(255)  NOT NULL,
  phone         VARCHAR(20),
  avatar_url    TEXT,
  role          VARCHAR(20)   NOT NULL DEFAULT 'USER',
  daily_limit   NUMERIC(18,2) NOT NULL DEFAULT 100000.00,
  monthly_limit NUMERIC(18,2) NOT NULL DEFAULT 1000000.00,
  is_active     BOOLEAN       DEFAULT TRUE,
  deleted_at    TIMESTAMP,
  created_at    TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP     DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE users ADD COLUMN IF NOT EXISTS phone VARCHAR(20);
ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_url TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS role VARCHAR(20) NOT NULL DEFAULT 'USER';
ALTER TABLE users ADD COLUMN IF NOT EXISTS daily_limit NUMERIC(18,2) NOT NULL DEFAULT 100000.00;
ALTER TABLE users ADD COLUMN IF NOT EXISTS monthly_limit NUMERIC(18,2) NOT NULL DEFAULT 1000000.00;
ALTER TABLE users ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT TRUE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP;
ALTER TABLE users ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

CREATE INDEX IF NOT EXISTS idx_users_email ON users (email);
CREATE INDEX IF NOT EXISTS idx_users_role  ON users (role);
CREATE INDEX IF NOT EXISTS idx_users_deleted_at ON users (deleted_at);

-- REFRESH TOKENS
CREATE TABLE IF NOT EXISTS refresh_tokens (
  id          BIGSERIAL PRIMARY KEY,
  user_id     BIGINT        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token       TEXT          UNIQUE NOT NULL,
  expires_at  TIMESTAMP     NOT NULL,
  is_revoked  BOOLEAN       DEFAULT FALSE,
  created_at  TIMESTAMP     DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_refresh_tokens_user_id ON refresh_tokens (user_id);
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_token   ON refresh_tokens (token);

-- WALLETS
CREATE TABLE IF NOT EXISTS wallets (
  id          BIGSERIAL PRIMARY KEY,
  user_id     BIGINT        UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  balance     NUMERIC(18,2) NOT NULL DEFAULT 0.00 CHECK (balance >= 0),
  currency    VARCHAR(10)   NOT NULL DEFAULT 'INR',
  status      VARCHAR(20)   NOT NULL DEFAULT 'ACTIVE',
  frozen_at   TIMESTAMP,
  deleted_at  TIMESTAMP,
  created_at  TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP     DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE wallets ADD COLUMN IF NOT EXISTS currency VARCHAR(10) NOT NULL DEFAULT 'INR';
ALTER TABLE wallets ADD COLUMN IF NOT EXISTS status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE';
ALTER TABLE wallets ADD COLUMN IF NOT EXISTS frozen_at TIMESTAMP;
ALTER TABLE wallets ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP;
ALTER TABLE wallets ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

CREATE INDEX IF NOT EXISTS idx_wallets_user_id ON wallets (user_id);
CREATE INDEX IF NOT EXISTS idx_wallets_status  ON wallets (status);

-- TRANSACTIONS
CREATE TABLE IF NOT EXISTS transactions (
  id                 BIGSERIAL PRIMARY KEY,
  wallet_id          BIGINT        NOT NULL REFERENCES wallets(id),
  type               VARCHAR(30)   NOT NULL,
  status             VARCHAR(20)   NOT NULL DEFAULT 'SUCCESS',
  amount             NUMERIC(18,2) NOT NULL CHECK (amount > 0),
  balance_after      NUMERIC(18,2) NOT NULL DEFAULT 0.00,
  reference_id       UUID          NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  description        TEXT,
  related_wallet_id  BIGINT        REFERENCES wallets(id),
  metadata           JSONB,
  created_at         TIMESTAMP     DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE transactions ADD COLUMN IF NOT EXISTS status VARCHAR(20) NOT NULL DEFAULT 'SUCCESS';
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS balance_after NUMERIC(18,2) NOT NULL DEFAULT 0.00;
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS reference_id UUID NOT NULL DEFAULT gen_random_uuid();
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS related_wallet_id BIGINT REFERENCES wallets(id);
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS metadata JSONB;

CREATE INDEX IF NOT EXISTS idx_transactions_wallet_id    ON transactions (wallet_id);
CREATE INDEX IF NOT EXISTS idx_transactions_reference_id ON transactions (reference_id);
CREATE INDEX IF NOT EXISTS idx_transactions_type         ON transactions (type);
CREATE INDEX IF NOT EXISTS idx_transactions_status       ON transactions (status);
CREATE INDEX IF NOT EXISTS idx_transactions_created_at   ON transactions (created_at DESC);

-- DOUBLE-ENTRY LEDGER ENTRIES
CREATE TABLE IF NOT EXISTS ledger_entries (
  id             BIGSERIAL PRIMARY KEY,
  transaction_id BIGINT        NOT NULL REFERENCES transactions(id) ON DELETE CASCADE,
  wallet_id      BIGINT        NOT NULL REFERENCES wallets(id),
  entry_type     VARCHAR(10)   NOT NULL CHECK (entry_type IN ('DEBIT', 'CREDIT')),
  amount         NUMERIC(18,2) NOT NULL CHECK (amount > 0),
  balance_after  NUMERIC(18,2) NOT NULL,
  created_at     TIMESTAMP     DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_ledger_entries_tx_id     ON ledger_entries (transaction_id);
CREATE INDEX IF NOT EXISTS idx_ledger_entries_wallet_id ON ledger_entries (wallet_id);
CREATE INDEX IF NOT EXISTS idx_ledger_entries_type      ON ledger_entries (entry_type);
CREATE INDEX IF NOT EXISTS idx_ledger_entries_created   ON ledger_entries (created_at DESC);

-- BENEFICIARIES
CREATE TABLE IF NOT EXISTS beneficiaries (
  id                  BIGSERIAL PRIMARY KEY,
  user_id             BIGINT        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  beneficiary_user_id BIGINT        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  nickname            VARCHAR(100),
  account_number      VARCHAR(50),
  created_at          TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT unique_user_beneficiary UNIQUE (user_id, beneficiary_user_id)
);

CREATE INDEX IF NOT EXISTS idx_beneficiaries_user_id ON beneficiaries (user_id);

-- FRIENDS / CONTACTS
CREATE TABLE IF NOT EXISTS friends (
  id             BIGSERIAL PRIMARY KEY,
  user_id        BIGINT        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  friend_user_id BIGINT        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status         VARCHAR(20)   NOT NULL DEFAULT 'ACCEPTED',
  created_at     TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT unique_user_friend UNIQUE (user_id, friend_user_id)
);

CREATE INDEX IF NOT EXISTS idx_friends_user_id ON friends (user_id);

-- EXPENSES (BILL SPLITS)
CREATE TABLE IF NOT EXISTS expenses (
  id             BIGSERIAL PRIMARY KEY,
  payer_id       BIGINT        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  total_amount   NUMERIC(18,2) NOT NULL CHECK (total_amount > 0),
  personal_share NUMERIC(18,2) NOT NULL CHECK (personal_share >= 0),
  category       VARCHAR(50)   NOT NULL DEFAULT 'Other',
  description    TEXT,
  receipt_url    TEXT,
  status         VARCHAR(20)   NOT NULL DEFAULT 'ACTIVE',
  created_at     TIMESTAMP     DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_expenses_payer_id ON expenses (payer_id);
CREATE INDEX IF NOT EXISTS idx_expenses_category ON expenses (category);
CREATE INDEX IF NOT EXISTS idx_expenses_created  ON expenses (created_at DESC);

-- EXPENSE SPLITS (WHO OWES WHAT)
CREATE TABLE IF NOT EXISTS expense_splits (
  id           BIGSERIAL PRIMARY KEY,
  expense_id   BIGINT        NOT NULL REFERENCES expenses(id) ON DELETE CASCADE,
  user_id      BIGINT        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  amount_owed  NUMERIC(18,2) NOT NULL CHECK (amount_owed > 0),
  amount_paid  NUMERIC(18,2) NOT NULL DEFAULT 0.00 CHECK (amount_paid >= 0),
  status       VARCHAR(20)   NOT NULL DEFAULT 'PENDING',
  created_at   TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT unique_expense_user UNIQUE (expense_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_expense_splits_expense_id ON expense_splits (expense_id);
CREATE INDEX IF NOT EXISTS idx_expense_splits_user_id    ON expense_splits (user_id);
CREATE INDEX IF NOT EXISTS idx_expense_splits_status     ON expense_splits (status);

-- REIMBURSEMENTS (SETTLEMENT HISTORY)
CREATE TABLE IF NOT EXISTS reimbursements (
  id               BIGSERIAL PRIMARY KEY,
  expense_id       BIGINT        NOT NULL REFERENCES expenses(id) ON DELETE CASCADE,
  expense_split_id BIGINT        NOT NULL REFERENCES expense_splits(id) ON DELETE CASCADE,
  from_user_id     BIGINT        NOT NULL REFERENCES users(id),
  to_user_id       BIGINT        NOT NULL REFERENCES users(id),
  amount           NUMERIC(18,2) NOT NULL CHECK (amount > 0),
  transaction_id   BIGINT        REFERENCES transactions(id),
  settled_at       TIMESTAMP     DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_reimbursements_expense_id ON reimbursements (expense_id);
CREATE INDEX IF NOT EXISTS idx_reimbursements_from_user  ON reimbursements (from_user_id);
CREATE INDEX IF NOT EXISTS idx_reimbursements_to_user    ON reimbursements (to_user_id);

-- IDEMPOTENCY KEYS
CREATE TABLE IF NOT EXISTS idempotency_keys (
  id           BIGSERIAL PRIMARY KEY,
  key          VARCHAR(255)  UNIQUE NOT NULL,
  user_id      BIGINT        NOT NULL REFERENCES users(id),
  endpoint     VARCHAR(255)  NOT NULL,
  response     JSONB,
  created_at   TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
  expires_at   TIMESTAMP     NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_idempotency_key     ON idempotency_keys (key);
CREATE INDEX IF NOT EXISTS idx_idempotency_user_id ON idempotency_keys (user_id);

-- NOTIFICATIONS
CREATE TABLE IF NOT EXISTS notifications (
  id          BIGSERIAL PRIMARY KEY,
  user_id     BIGINT        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type        VARCHAR(50)   NOT NULL,
  title       VARCHAR(255)  NOT NULL,
  message     TEXT          NOT NULL,
  is_read     BOOLEAN       DEFAULT FALSE,
  metadata    JSONB,
  created_at  TIMESTAMP     DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_id    ON notifications (user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read    ON notifications (is_read);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications (created_at DESC);

-- PAYMENT ORDERS
CREATE TABLE IF NOT EXISTS payment_orders (
  id           BIGSERIAL PRIMARY KEY,
  user_id      BIGINT        NOT NULL REFERENCES users(id),
  wallet_id    BIGINT        NOT NULL REFERENCES wallets(id),
  provider     VARCHAR(50)   NOT NULL DEFAULT 'mock',
  order_id     UUID          NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  amount       NUMERIC(18,2) NOT NULL CHECK (amount > 0),
  currency     VARCHAR(10)   NOT NULL DEFAULT 'INR',
  status       VARCHAR(30)   NOT NULL DEFAULT 'PENDING',
  metadata     JSONB,
  created_at   TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMP     DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_payment_orders_user_id  ON payment_orders (user_id);
CREATE INDEX IF NOT EXISTS idx_payment_orders_order_id ON payment_orders (order_id);
CREATE INDEX IF NOT EXISTS idx_payment_orders_status   ON payment_orders (status);

-- AUDIT LOGS
CREATE TABLE IF NOT EXISTS audit_logs (
  id          BIGSERIAL PRIMARY KEY,
  user_id     BIGINT        REFERENCES users(id),
  action      VARCHAR(100)  NOT NULL,
  entity      VARCHAR(50)   NOT NULL,
  entity_id   BIGINT,
  metadata    JSONB,
  ip_address  VARCHAR(50),
  user_agent  TEXT,
  created_at  TIMESTAMP     DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id    ON audit_logs (user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action     ON audit_logs (action);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs (created_at DESC);