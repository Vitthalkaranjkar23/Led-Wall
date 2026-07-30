const request = require('supertest')
const { randomUUID: uuidv4 } = require('crypto')
const app = require('../app')
const { pool } = require('../config/db.config')
const { initDatabase } = require('../database/init')

let accessToken
let recipientToken
const idempotencyKey = uuidv4()

beforeAll(async () => {
  await initDatabase()

  const email = `wallet_${Date.now()}@example.com`
  await request(app).post('/api/v1/auth/signup').send({ name: 'Wallet User', email, password: 'password123' })
  const loginRes = await request(app).post('/api/v1/auth/login').send({ email, password: 'password123' })
  accessToken = loginRes.body.data.access_token

  // Second user for transfer
  const email2 = `recipient_${Date.now()}@example.com`
  await request(app).post('/api/v1/auth/signup').send({ name: 'Recipient', email: email2, password: 'password123' })
  const loginRes2 = await request(app).post('/api/v1/auth/login').send({ email: email2, password: 'password123' })
  recipientToken = loginRes2.body.data.access_token
})

afterAll(async () => {
  await pool.end()
})

describe('Wallet API', () => {
  describe('GET /api/v1/wallet', () => {
    it('should return wallet details', async () => {
      const res = await request(app)
        .get('/api/v1/wallet')
        .set('Authorization', `Bearer ${accessToken}`)

      expect(res.status).toBe(200)
      expect(res.body.data.wallet.balance).toBe(0)
      expect(res.body.data.wallet.status).toBe('ACTIVE')
    })

    it('should fail without auth', async () => {
      const res = await request(app).get('/api/v1/wallet')
      expect(res.status).toBe(401)
    })
  })

  describe('POST /api/v1/wallet/deposit', () => {
    it('should deposit money', async () => {
      const res = await request(app)
        .post('/api/v1/wallet/deposit')
        .set('Authorization', `Bearer ${accessToken}`)
        .set('Idempotency-Key', uuidv4())
        .send({ amount: 1000 })

      expect(res.status).toBe(200)
      expect(res.body.data.balance).toBe(1000)
      expect(res.body.data.transaction.type).toBe('DEPOSIT')
    })

    it('should return same response for duplicate idempotency key', async () => {
      const key = uuidv4()
      await request(app)
        .post('/api/v1/wallet/deposit')
        .set('Authorization', `Bearer ${accessToken}`)
        .set('Idempotency-Key', key)
        .send({ amount: 50 })

      const res2 = await request(app)
        .post('/api/v1/wallet/deposit')
        .set('Authorization', `Bearer ${accessToken}`)
        .set('Idempotency-Key', key)
        .send({ amount: 50 })

      expect(res2.status).toBe(200)
    })

    it('should reject negative amount', async () => {
      const res = await request(app)
        .post('/api/v1/wallet/deposit')
        .set('Authorization', `Bearer ${accessToken}`)
        .set('Idempotency-Key', uuidv4())
        .send({ amount: -100 })

      expect(res.status).toBe(400)
    })

    it('should require Idempotency-Key', async () => {
      const res = await request(app)
        .post('/api/v1/wallet/deposit')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ amount: 100 })

      expect(res.status).toBe(400)
      expect(res.body.message).toMatch(/Idempotency/i)
    })
  })

  describe('POST /api/v1/wallet/withdraw', () => {
    it('should withdraw money', async () => {
      const res = await request(app)
        .post('/api/v1/wallet/withdraw')
        .set('Authorization', `Bearer ${accessToken}`)
        .set('Idempotency-Key', uuidv4())
        .send({ amount: 200 })

      expect(res.status).toBe(200)
      expect(res.body.data.transaction.type).toBe('WITHDRAWAL')
    })

    it('should fail on insufficient balance', async () => {
      const res = await request(app)
        .post('/api/v1/wallet/withdraw')
        .set('Authorization', `Bearer ${accessToken}`)
        .set('Idempotency-Key', uuidv4())
        .send({ amount: 999999 })

      expect(res.status).toBe(400)
      expect(res.body.message).toMatch(/insufficient/i)
    })
  })

  describe('POST /api/v1/wallet/transfer', () => {
    let recipientWalletId

    it('should get recipient wallet ID', async () => {
      const res = await request(app)
        .get('/api/v1/wallet')
        .set('Authorization', `Bearer ${recipientToken}`)

      recipientWalletId = res.body.data.wallet.id
      expect(recipientWalletId).toBeDefined()
    })

    it('should transfer money', async () => {
      const res = await request(app)
        .post('/api/v1/wallet/transfer')
        .set('Authorization', `Bearer ${accessToken}`)
        .set('Idempotency-Key', uuidv4())
        .send({ recipient_wallet_id: recipientWalletId, amount: 100, description: 'Test transfer' })

      expect(res.status).toBe(200)
      expect(res.body.data.transaction.type).toBe('TRANSFER_DEBIT')
    })

    it('should reject self-transfer', async () => {
      const myWallet = await request(app).get('/api/v1/wallet').set('Authorization', `Bearer ${accessToken}`)

      const res = await request(app)
        .post('/api/v1/wallet/transfer')
        .set('Authorization', `Bearer ${accessToken}`)
        .set('Idempotency-Key', uuidv4())
        .send({ recipient_wallet_id: myWallet.body.data.wallet.id, amount: 10 })

      expect(res.status).toBe(400)
    })
  })

  describe('PATCH /api/v1/wallet/freeze + /unfreeze', () => {
    it('should freeze wallet', async () => {
      const res = await request(app)
        .patch('/api/v1/wallet/freeze')
        .set('Authorization', `Bearer ${accessToken}`)

      expect(res.status).toBe(200)
      expect(res.body.data.wallet.status).toBe('FROZEN')
    })

    it('should block deposit on frozen wallet', async () => {
      const res = await request(app)
        .post('/api/v1/wallet/deposit')
        .set('Authorization', `Bearer ${accessToken}`)
        .set('Idempotency-Key', uuidv4())
        .send({ amount: 100 })

      expect(res.status).toBe(400)
    })

    it('should unfreeze wallet', async () => {
      const res = await request(app)
        .patch('/api/v1/wallet/unfreeze')
        .set('Authorization', `Bearer ${accessToken}`)

      expect(res.status).toBe(200)
      expect(res.body.data.wallet.status).toBe('ACTIVE')
    })
  })
})
