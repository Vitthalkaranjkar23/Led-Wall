# 💳 High-Throughput Wallet System

A production-grade fintech wallet backend built with **Node.js**, **Express**, **PostgreSQL**, **Redis**, and **Kafka** — designed for ACID compliance, high concurrency, and horizontal scalability.

[![CI](https://github.com/your-username/wallet-system/actions/workflows/ci.yml/badge.svg)](https://github.com/your-username/wallet-system/actions)

---

## ✨ Features

| Category | Details |
|---|---|
| **Auth** | Signup, Login, Refresh Token (rotation), Logout, Change Password, Update Profile |
| **Wallet** | Get Wallet, Deposit, Withdraw, Transfer, Freeze, Unfreeze |
| **Transactions** | Paginated Ledger, Filtering, Sorting, Date Ranges, Transaction Details |
| **Payments** | Provider Abstraction (Mock/Razorpay/Stripe), Create Order, Verify, Webhook |
| **Notifications** | Auto-notify on all wallet events, Mark as Read |
| **Caching** | Redis cache for wallet + user profiles with automatic invalidation |
| **Events** | Kafka producer/consumer for loose coupling (DepositCompleted, etc.) |
| **Security** | Helmet, CORS, Rate Limiting, bcrypt, JWT, Idempotency Keys |
| **Validation** | Zod schemas on all endpoints |
| **Logging** | Winston (structured) + Morgan (HTTP) |
| **Docs** | OpenAPI 3.1 Swagger at `/api-docs` |
| **Tests** | Jest + Supertest integration tests |
| **Docker** | Multi-stage Dockerfile + docker-compose (PG + Redis + Kafka + Zookeeper) |
| **CI** | GitHub Actions on every push |

---

## 🏗️ Architecture

```
Route → Controller → Service → Repository → PostgreSQL
                          ↓
                     Redis Cache
                          ↓
                   Kafka Producer → Consumer → Notification Service
```

**SOLID Principles enforced:**
- Repositories: SQL only, zero business logic
- Services: Business logic only, zero HTTP
- Controllers: Request/response only, zero SQL

---

## 🚀 Getting Started

### Prerequisites
- Node.js ≥ 20
- PostgreSQL ≥ 14
- Redis ≥ 7 (optional — app degrades gracefully)
- Kafka (optional — controlled by `KAFKA_ENABLED`)

### Installation

```bash
git clone https://github.com/your-username/wallet-system.git
cd wallet-system/backend
npm install
cp .env.example .env
# Edit .env with your credentials
npm run dev
```

### Docker (Full Stack)

```bash
cd backend
docker compose up --build
```

App → http://localhost:5000  
Swagger → http://localhost:5000/api-docs

---

## ⚙️ Environment Variables

| Variable | Required | Default | Description |
|---|---|---|---|
| `PORT` | ✅ | `5000` | HTTP port |
| `DB_HOST` | ✅ | — | PostgreSQL host |
| `DB_PORT` | ✅ | — | PostgreSQL port |
| `DB_NAME` | ✅ | — | Database name |
| `DB_USER` | ✅ | — | Database user |
| `DB_PASSWORD` | ✅ | — | Database password |
| `JWT_SECRET` | ✅ | — | Access token secret (≥32 chars) |
| `JWT_EXPIRES_IN` | ✅ | `15m` | Access token expiry |
| `JWT_REFRESH_SECRET` | ✅ | — | Refresh token secret (≥32 chars) |
| `JWT_REFRESH_EXPIRES_IN` | ✅ | `7d` | Refresh token expiry |
| `REDIS_HOST` | ❌ | `localhost` | Redis host |
| `REDIS_PORT` | ❌ | `6379` | Redis port |
| `REDIS_PASSWORD` | ❌ | — | Redis password |
| `KAFKA_ENABLED` | ❌ | `false` | Enable Kafka events |
| `KAFKA_BROKERS` | ❌ | `localhost:9092` | Kafka broker list (comma-separated) |
| `PAYMENT_PROVIDER` | ❌ | `mock` | `mock` \| `razorpay` \| `stripe` |
| `RAZORPAY_KEY_ID` | ❌ | — | Razorpay key (if provider=razorpay) |
| `RAZORPAY_KEY_SECRET` | ❌ | — | Razorpay secret |
| `STRIPE_SECRET_KEY` | ❌ | — | Stripe secret (if provider=stripe) |
| `CORS_ORIGIN` | ❌ | `*` | CORS allowed origin |

> **Startup fails fast** if any `✅` variable is missing.

---

## 📁 Project Structure

```
backend/
├── src/
│   ├── config/          # App, DB, Redis, Kafka, Swagger configs + env validator
│   ├── controllers/     # HTTP request/response handlers only
│   ├── database/        # Schema SQL + initialization
│   ├── kafka/           # Producer, consumer, topic constants
│   ├── middlewares/     # Auth, validate, idempotency, rate limiter, error handler
│   ├── models/          # Plain JS classes mapping DB rows
│   ├── payments/        # Payment provider abstraction + Factory
│   │   └── providers/   # Base, Mock, Razorpay, Stripe providers
│   ├── repositories/    # Pure SQL queries
│   ├── routes/          # Express routers with Swagger JSDoc
│   ├── services/        # Business logic
│   ├── tests/           # Jest + Supertest integration tests
│   ├── utils/           # ApiError, asyncHandler, JWT, logger, cache, response helpers
│   └── validators/      # Zod schemas per module
├── .env
├── .env.example
├── .eslintrc.js
├── .prettierrc
├── .dockerignore
├── Dockerfile
├── docker-compose.yml
├── package.json
└── server.js
```

---

## 📡 API Reference

**Base URL:** `http://localhost:5000/api/v1`  
**Full interactive docs:** `http://localhost:5000/api-docs`

### Auth

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/auth/signup` | ❌ | Register new user |
| POST | `/auth/login` | ❌ | Login → access + refresh tokens |
| POST | `/auth/refresh-token` | ❌ | Rotate refresh token |
| POST | `/auth/logout` | ✅ | Revoke token(s) |
| PUT | `/auth/change-password` | ✅ | Change password |
| PUT | `/auth/profile` | ✅ | Update profile |
| GET | `/auth/me` | ✅ | Get current user |

### Wallet

| Method | Endpoint | Auth | Idempotent | Description |
|---|---|---|---|---|
| GET | `/wallet` | ✅ | — | Get wallet |
| GET | `/wallet/status` | ✅ | — | Get wallet status |
| POST | `/wallet/deposit` | ✅ | ✅ | Deposit money |
| POST | `/wallet/withdraw` | ✅ | ✅ | Withdraw money |
| POST | `/wallet/transfer` | ✅ | ✅ | Transfer to wallet |
| PATCH | `/wallet/freeze` | ✅ | — | Freeze wallet |
| PATCH | `/wallet/unfreeze` | ✅ | — | Unfreeze wallet |

### Transactions

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/transactions` | ✅ | History (paginated, filtered, sorted) |
| GET | `/transactions/:id` | ✅ | Single transaction |

**Query params:** `page`, `limit`, `type`, `sort_by`, `sort_order`, `start_date`, `end_date`, `min_amount`, `max_amount`

### Payments

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/payments/create-order` | ✅ | Create payment order |
| POST | `/payments/verify` | ✅ | Verify + credit wallet |
| POST | `/payments/webhook` | ❌ | Provider webhook |

### Notifications

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/notifications` | ✅ | Get notifications (paginated) |
| PATCH | `/notifications/:id/read` | ✅ | Mark as read |
| PATCH | `/notifications/read-all` | ✅ | Mark all as read |

### Health

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Service alive |
| GET | `/ready` | DB connectivity check |
| GET | `/live` | Liveness probe |

---

## 💰 Idempotency

For `deposit`, `withdraw`, `transfer`, and `payments/create-order`, include:

```http
Idempotency-Key: <uuid>
```

Duplicate requests with the same key return the cached response without re-executing.

---

## 🔄 Payment Providers

Swap payment providers by setting `PAYMENT_PROVIDER` env var — **zero code changes**:

```
PAYMENT_PROVIDER=mock      # Default (simulated success)
PAYMENT_PROVIDER=razorpay  # Activate by installing razorpay package
PAYMENT_PROVIDER=stripe    # Activate by installing stripe package
```

---

## 🔐 Security

- **Helmet** — Sets secure HTTP headers
- **CORS** — Configurable allowed origins
- **Rate Limiting** — 100 req/15min global, 10/15min auth, 5/min sensitive endpoints
- **bcrypt** — Password hashing (10 rounds)
- **JWT** — Short-lived access (15m) + rotating refresh tokens (7d)
- **Idempotency** — Prevents duplicate financial operations
- **SELECT FOR UPDATE** — PostgreSQL row-level locking on transfers

---

## 🧪 Tests

```bash
npm test               # Run all tests
npm run test:coverage  # With coverage report
```

---

## 🛠️ Development

```bash
npm run dev     # Start with nodemon
npm run lint    # ESLint check
npm run format  # Prettier format
```

---

## 📊 Database Schema

| Table | Primary Key | Notes |
|---|---|---|
| `users` | `BIGSERIAL` | Soft delete via `deleted_at` |
| `wallets` | `BIGSERIAL` | One per user, `NUMERIC(18,2)` balance |
| `transactions` | `BIGSERIAL` | UUID `reference_id` for idempotency |
| `refresh_tokens` | `BIGSERIAL` | Revocable, expirable |
| `notifications` | `BIGSERIAL` | Auto-created on wallet events |
| `payment_orders` | `BIGSERIAL` | UUID `order_id` |
| `idempotency_keys` | `BIGSERIAL` | 24h TTL |
| `audit_logs` | `BIGSERIAL` | Immutable audit trail |

## 📄 Documentation

- [System Architecture & Working Guide](file:///e:/wallet/backend/docs/ARCHITECTURE_AND_WORKING.md)
- [OpenAPI / Swagger Specs](http://localhost:5000/api-docs)

---

## 📄 License

MIT
