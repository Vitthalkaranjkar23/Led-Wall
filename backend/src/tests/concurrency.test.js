const request = require('supertest')
const { randomUUID: uuidv4 } = require('crypto')
const app = require('../app')
const { pool } = require('../config/db.config')
const { initDatabase } = require('../database/init')

describe('Financial Concurrency & Row Locking Tests', () => {
  let userAToken, userBToken, walletBId

  beforeAll(async () => {
    await initDatabase()

    // Setup test users
    const emailA = `concurrency_a_${Date.now()}@test.com`
    const emailB = `concurrency_b_${Date.now()}@test.com`

    await request(app).post('/api/v1/auth/signup').send({
      name: 'User Concurrent A',
      email: emailA,
      password: 'Password123!',
    })

    await request(app).post('/api/v1/auth/signup').send({
      name: 'User Concurrent B',
      email: emailB,
      password: 'Password123!',
    })

    const loginA = await request(app).post('/api/v1/auth/login').send({
      email: emailA,
      password: 'Password123!',
    })
    userAToken = loginA.body.data.access_token

    const loginB = await request(app).post('/api/v1/auth/login').send({
      email: emailB,
      password: 'Password123!',
    })
    userBToken = loginB.body.data.access_token

    // Get wallet B ID
    const walletBRes = await request(app).get('/api/v1/wallet').set('Authorization', `Bearer ${userBToken}`)
    walletBId = walletBRes.body.data.wallet.id

    // Deposit initial balance of ₹1,000 to User A
    await request(app)
      .post('/api/v1/wallet/deposit')
      .set('Authorization', `Bearer ${userAToken}`)
      .set('Idempotency-Key', uuidv4())
      .send({ amount: 1000, description: 'Initial test funds' })
  })

  afterAll(async () => {
    await pool.end()
  })

  test('Concurrent transfers exceeding balance must fail gracefully without negative balance', async () => {
    // Wallet A has ₹1,000. Launch 2 simultaneous transfer requests of ₹700 each.
    // Only one should succeed; the second must be rejected with 400 Insufficient balance.
    const req1 = request(app)
      .post('/api/v1/wallet/transfer')
      .set('Authorization', `Bearer ${userAToken}`)
      .set('Idempotency-Key', uuidv4())
      .send({ recipient_wallet_id: walletBId, amount: 700, description: 'Parallel Transfer 1' })

    const req2 = request(app)
      .post('/api/v1/wallet/transfer')
      .set('Authorization', `Bearer ${userAToken}`)
      .set('Idempotency-Key', uuidv4())
      .send({ recipient_wallet_id: walletBId, amount: 700, description: 'Parallel Transfer 2' })

    const results = await Promise.all([req1, req2])

    const successCount = results.filter((r) => r.status === 200).length
    const failCount = results.filter((r) => r.status === 400).length

    expect(successCount).toBe(1)
    expect(failCount).toBe(1)

    // Verify remaining balance in Wallet A is exactly ₹300 (1000 - 700)
    const finalWalletA = await request(app).get('/api/v1/wallet').set('Authorization', `Bearer ${userAToken}`)
    expect(Number(finalWalletA.body.data.wallet.balance)).toBe(300)

    // Verify wallet B received exactly ₹700
    const finalWalletB = await request(app).get('/api/v1/wallet').set('Authorization', `Bearer ${userBToken}`)
    expect(Number(finalWalletB.body.data.wallet.balance)).toBe(700)
  })
})
