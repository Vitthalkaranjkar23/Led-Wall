const request = require('supertest')
const { randomUUID: uuidv4 } = require('crypto')
const app = require('../app')
const { pool } = require('../config/db.config')
const { initDatabase } = require('../database/init')

let accessToken

beforeAll(async () => {
  await initDatabase()

  const email = `txn_${Date.now()}@example.com`
  await request(app).post('/api/v1/auth/signup').send({ name: 'TxnUser', email, password: 'password123' })
  const loginRes = await request(app).post('/api/v1/auth/login').send({ email, password: 'password123' })
  accessToken = loginRes.body.data.access_token

  // Seed some transactions
  for (let i = 0; i < 3; i++) {
    await request(app)
      .post('/api/v1/wallet/deposit')
      .set('Authorization', `Bearer ${accessToken}`)
      .set('Idempotency-Key', uuidv4())
      .send({ amount: 100 * (i + 1) })
  }
})

afterAll(async () => {
  await pool.end()
})

describe('Transaction API', () => {
  describe('GET /api/v1/transactions', () => {
    it('should return paginated history', async () => {
      const res = await request(app)
        .get('/api/v1/transactions')
        .set('Authorization', `Bearer ${accessToken}`)

      expect(res.status).toBe(200)
      expect(Array.isArray(res.body.data)).toBe(true)
      expect(res.body.meta.total).toBeGreaterThanOrEqual(3)
      expect(res.body.meta.page).toBe(1)
    })

    it('should filter by type', async () => {
      const res = await request(app)
        .get('/api/v1/transactions?type=DEPOSIT')
        .set('Authorization', `Bearer ${accessToken}`)

      expect(res.status).toBe(200)
      res.body.data.forEach((t) => expect(t.type).toBe('DEPOSIT'))
    })

    it('should respect pagination', async () => {
      const res = await request(app)
        .get('/api/v1/transactions?page=1&limit=2')
        .set('Authorization', `Bearer ${accessToken}`)

      expect(res.status).toBe(200)
      expect(res.body.data.length).toBeLessThanOrEqual(2)
      expect(res.body.meta.limit).toBe(2)
    })

    it('should sort by amount ascending', async () => {
      const res = await request(app)
        .get('/api/v1/transactions?sort_by=amount&sort_order=asc')
        .set('Authorization', `Bearer ${accessToken}`)

      expect(res.status).toBe(200)
      const amounts = res.body.data.map((t) => t.amount)
      for (let i = 1; i < amounts.length; i++) {
        expect(amounts[i]).toBeGreaterThanOrEqual(amounts[i - 1])
      }
    })

    it('should fail without auth', async () => {
      const res = await request(app).get('/api/v1/transactions')
      expect(res.status).toBe(401)
    })
  })

  describe('GET /api/v1/transactions/:id', () => {
    let transactionId

    it('should get transaction by ID', async () => {
      const listRes = await request(app)
        .get('/api/v1/transactions')
        .set('Authorization', `Bearer ${accessToken}`)

      transactionId = listRes.body.data[0].id

      const res = await request(app)
        .get(`/api/v1/transactions/${transactionId}`)
        .set('Authorization', `Bearer ${accessToken}`)

      expect(res.status).toBe(200)
      expect(res.body.data.transaction.id).toBe(transactionId)
    })

    it('should return 404 for non-existent transaction', async () => {
      const res = await request(app)
        .get('/api/v1/transactions/999999')
        .set('Authorization', `Bearer ${accessToken}`)

      expect(res.status).toBe(404)
    })
  })
})
