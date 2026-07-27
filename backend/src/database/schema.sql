-- ============================================================
-- HIGH-THROUGHPUT WALLET SYSTEM — FULL SCHEMA
-- ============================================================

-- USERS
CREATE TABLE IF NOT EXISTS users (
  id          BIGSERIAL PRIMARY KEY,
  name        VARCHAR(100)  NOT NULL,
  email       VARCHAR(255)  UNIQUE NOT NULL,
  password    VARCHAR(255)  NOT NULL,
  phone       VARCHAR(20),
  avatar_url  TEXT,
  is_active   BOOLEAN       DEFAULT TRUE,
  deleted_at  TIMESTAMP,
  created_at  TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP     DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users (email);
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
  balance     NUMERIC(18,2) NOT NULL DEFAULT 0.00,
  currency    VARCHAR(10)   NOT NULL DEFAULT 'INR',
  status      VARCHAR(20)   NOT NULL DEFAULT 'ACTIVE',
  frozen_at   TIMESTAMP,
  deleted_at  TIMESTAMP,
  created_at  TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP     DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_wallets_user_id ON wallets (user_id);
CREATE INDEX IF NOT EXISTS idx_wallets_status  ON wallets (status);

-- TRANSACTIONS (LEDGER)
CREATE TABLE IF NOT EXISTS transactions (
  id                 BIGSERIAL PRIMARY KEY,
  wallet_id          BIGINT        NOT NULL REFERENCES wallets(id),
  type               VARCHAR(30)   NOT NULL,
  amount             NUMERIC(18,2) NOT NULL CHECK (amount > 0),
  balance_after      NUMERIC(18,2) NOT NULL,
  reference_id       UUID          NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  description        TEXT,
  related_wallet_id  BIGINT        REFERENCES wallets(id),
  metadata           JSONB,
  created_at         TIMESTAMP     DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_transactions_wallet_id    ON transactions (wallet_id);
CREATE INDEX IF NOT EXISTS idx_transactions_reference_id ON transactions (reference_id);
CREATE INDEX IF NOT EXISTS idx_transactions_type         ON transactions (type);
CREATE INDEX IF NOT EXISTS idx_transactions_created_at   ON transactions (created_at DESC);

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