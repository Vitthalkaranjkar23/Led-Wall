const request = require('supertest')
const app = require('../../app')
const { pool } = require('../../config/db.config')
const { initDatabase } = require('../../database/init')

beforeAll(async () => {
  await initDatabase()
})

afterAll(async () => {
  await pool.end()
})

describe('Auth API', () => {
  const testUser = {
    name: 'Test User',
    email: `test_${Date.now()}@example.com`,
    password: 'password123',
  }

  let accessToken
  let refreshToken

  describe('POST /api/v1/auth/signup', () => {
    it('should create a new user', async () => {
      const res = await request(app).post('/api/v1/auth/signup').send(testUser)
      expect(res.status).toBe(201)
      expect(res.body.success).toBe(true)
      expect(res.body.message).toBe('Account created successfully')
    })

    it('should fail on duplicate email', async () => {
      const res = await request(app).post('/api/v1/auth/signup').send(testUser)
      expect(res.status).toBe(409)
      expect(res.body.success).toBe(false)
    })

    it('should fail on invalid email', async () => {
      const res = await request(app)
        .post('/api/v1/auth/signup')
        .send({ ...testUser, email: 'not-an-email' })
      expect(res.status).toBe(400)
      expect(res.body.errors).toBeDefined()
    })

    it('should fail on short password', async () => {
      const res = await request(app)
        .post('/api/v1/auth/signup')
        .send({ ...testUser, password: 'short', email: 'new@example.com' })
      expect(res.status).toBe(400)
    })
  })

  describe('POST /api/v1/auth/login', () => {
    it('should login and return tokens', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: testUser.email, password: testUser.password })

      expect(res.status).toBe(200)
      expect(res.body.data.access_token).toBeDefined()
      expect(res.body.data.refresh_token).toBeDefined()

      accessToken = res.body.data.access_token
      refreshToken = res.body.data.refresh_token
    })

    it('should fail on wrong password', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: testUser.email, password: 'wrongpassword' })
      expect(res.status).toBe(401)
    })

    it('should fail on unknown email', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: 'nobody@nowhere.com', password: 'password123' })
      expect(res.status).toBe(401)
    })
  })

  describe('GET /api/v1/auth/me', () => {
    it('should return current user', async () => {
      const res = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${accessToken}`)

      expect(res.status).toBe(200)
      expect(res.body.data.user.email).toBe(testUser.email)
    })

    it('should fail without token', async () => {
      const res = await request(app).get('/api/v1/auth/me')
      expect(res.status).toBe(401)
    })
  })

  describe('POST /api/v1/auth/refresh-token', () => {
    it('should return new tokens', async () => {
      const res = await request(app)
        .post('/api/v1/auth/refresh-token')
        .send({ refresh_token: refreshToken })

      expect(res.status).toBe(200)
      expect(res.body.data.access_token).toBeDefined()
    })

    it('should fail with invalid refresh token', async () => {
      const res = await request(app)
        .post('/api/v1/auth/refresh-token')
        .send({ refresh_token: 'invalid.token.here' })
      expect(res.status).toBe(401)
    })
  })

  describe('PUT /api/v1/auth/change-password', () => {
    it('should change password', async () => {
      const res = await request(app)
        .put('/api/v1/auth/change-password')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ current_password: testUser.password, new_password: 'newpassword123' })
      expect(res.status).toBe(200)
    })

    it('should fail on wrong current password', async () => {
      const loginRes = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: testUser.email, password: 'newpassword123' })
      accessToken = loginRes.body.data.access_token

      const res = await request(app)
        .put('/api/v1/auth/change-password')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ current_password: 'wrongpassword', new_password: 'another123' })
      expect(res.status).toBe(401)
    })
  })

  describe('PUT /api/v1/auth/profile', () => {
    it('should update profile', async () => {
      const res = await request(app)
        .put('/api/v1/auth/profile')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ name: 'Updated Name', phone: '+919876543210' })
      expect(res.status).toBe(200)
      expect(res.body.data.user.name).toBe('Updated Name')
    })
  })

  describe('POST /api/v1/auth/logout', () => {
    it('should logout successfully', async () => {
      const res = await request(app)
        .post('/api/v1/auth/logout')
        .set('Authorization', `Bearer ${accessToken}`)
      expect(res.status).toBe(200)
    })
  })
})
