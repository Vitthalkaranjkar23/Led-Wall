# 📘 System Architecture & Working Documentation

## 1. Overview
The **High-Throughput Distributed Wallet System** is a production-grade fintech backend built with **Node.js**, **Express**, **PostgreSQL**, **Redis**, and **Kafka**. It provides transactional balance management, wallet-to-wallet transfers, payment provider integrations, real-time notification dispatching, idempotency protection, and automated schema migrations.

---

## 2. Core Architecture & Layered Design

```
Client Request
      │
      ▼
┌─────────────────────────┐
│ Middlewares             │  (Helmet, CORS, Rate Limit, Auth, Zod Validation, Idempotency)
└────────────┬────────────┘
             │
             ▼
┌─────────────────────────┐
│ Controllers             │  (Extract request data, format response, zero business logic)
└────────────┬────────────┘
             │
             ▼
┌─────────────────────────┐
│ Services                │  (Business rules, transactions, cache invalidation)
└──────┬──────────────┬───┘
       │              │
       ▼              ▼
┌──────────────┐ ┌──────────────┐
│ Repositories │ │ Redis Cache  │  (SQL queries with pg pool / Caching layer with fallback)
└──────┬───────┘ └──────────────┘
       │
       ▼
┌──────────────┐
│ PostgreSQL   │  (ACID Compliance, Row-Level Locking with SELECT FOR UPDATE)
└──────────────┘
```

### Layered Separation of Responsibilities
1. **Routes & Middlewares**: Handles rate-limiting, CORS, JWT authentication, Zod input validation (`validate.middleware.js`), and idempotency checks (`idempotency.middleware.js`).
2. **Controllers**: Pure HTTP adapters that unpack request payloads and send standardized JSON responses.
3. **Services**: Core domain logic (e.g. deposit, withdrawal, money transfer). Manages database transactions via `withTransaction.js`.
4. **Repositories**: Parameterized PostgreSQL queries. Zero business or domain logic.
5. **Database / Caching**: PostgreSQL for persistent data integrity; Redis for high-speed caching of user profiles and wallet metadata.

---

## 3. Key Technical Capabilities & Principles

### A. Double-Spending Prevention & ACID Compliance
- Transfers execute inside explicit database transactions using `withTransaction`.
- Wallet balance updates use PostgreSQL **row-level locking** (`SELECT ... FOR UPDATE`) sorted by wallet ID to prevent deadlocks and concurrent race conditions.

### B. Idempotency Safeguards
- Financial endpoints (`/deposit`, `/withdraw`, `/transfer`, `/payments/create-order`) require an `Idempotency-Key` header.
- Cached responses for completed idempotency keys are returned immediately for duplicate network requests without re-executing business operations.

### C. Graceful System Fallbacks
- **Redis Fallback**: If Redis is offline, the system automatically logs a warning (`Redis unavailable — caching disabled`) and falls back directly to PostgreSQL without crashing or logging infinite reconnect errors.
- **Kafka Event Fallback**: Controlled by `KAFKA_ENABLED=false`. When disabled, event processing falls back to synchronous in-app operations.

---

## 4. How to Run the Project

### Prerequisites
- Node.js ≥ 18
- PostgreSQL server running locally or via Docker

### 1. Configure Environment Variables
Ensure `.env` exists in `backend/`:
```env
PORT=5000
NODE_ENV=development
DB_HOST=localhost
DB_PORT=5432
DB_NAME=wallet_system
DB_USER=postgres
DB_PASSWORD=your_password
JWT_SECRET=your_jwt_secret_at_least_32_chars
JWT_REFRESH_SECRET=your_jwt_refresh_secret_at_least_32_chars
KAFKA_ENABLED=false
```

### 2. Run Development Server
```bash
cd backend
npm run dev
```
- Server starts on `http://localhost:5000`
- Interactive Swagger API Documentation is available at `http://localhost:5000/api-docs`

### 3. Run Test Suite
```bash
npm test
```
Executes all 36 automated unit and integration tests covering authentication, wallet operations, transactions, and error handling.

---

## 5. Summary of Resolved Issues

| Issue | Root Cause | Solution Applied |
|---|---|---|
| **Server Crash on Startup (`npm run dev`)** | `schema.sql` failed with `column "deleted_at" / "reference_id" does not exist` when initializing existing PostgreSQL tables created under prior schema versions. | Added `ALTER TABLE ... ADD COLUMN IF NOT EXISTS` for missing columns across all tables in `schema.sql`. |
| **Infinite Redis Error Logs** | `ioredis` defaulted to infinite retries when Redis daemon was offline, spamming console logs. | Configured `maxRetriesPerRequest: 0` and a bounded `retryStrategy` in `redis.config.js`. |
| **Jest Test Failures** | 1. Test files used incorrect relative paths (`../../app` instead of `../app`).<br>2. `require('uuid')` threw ESM `SyntaxError: Unexpected token 'export'`. | 1. Fixed relative import paths.<br>2. Replaced `uuid` package imports with Node.js native `crypto.randomUUID()`. |
| **JWT Duplicate Token Violations** | Identical JWT signatures created within the same second produced duplicate tokens violating PostgreSQL `refresh_tokens.token` UNIQUE constraint. | Added unique JTI (nonce) to JWT payloads in `jwt.util.js`. |
| **Zod Validation Error Mapping** | `validate.middleware.js` attempted to read `result.error.errors` when Zod structured errors under `result.error.issues`. | Safely extracted issues using `result.error.issues \|\| result.error.errors \|\| []`. |
