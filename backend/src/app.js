const express = require('express')
const helmet = require('helmet')
const cors = require('cors')
const morgan = require('morgan')
const swaggerUi = require('swagger-ui-express')

const routes = require('./routes')
const swaggerSpec = require('./config/swagger.config')
const notFound = require('./middlewares/notFound.middleware')
const errorHandler = require('./middlewares/errorHandler.middleware')
const { globalLimiter } = require('./middlewares/rateLimiter.middleware')
const { cors: corsConfig } = require('./config/app.config')
const logger = require('./utils/logger')

const app = express()

// ── Security
app.use(helmet())
app.set('trust proxy', 1)

// ── CORS
app.use(cors({ origin: corsConfig.origin, credentials: true }))

// ── Body Parsers
app.use(express.json({ limit: '10kb' }))
app.use(express.urlencoded({ extended: true, limit: '10kb' }))

// ── HTTP Logging
app.use(morgan('combined', { stream: logger.stream }))

// ── Global Rate Limiter
app.use(globalLimiter)

// ── Swagger Docs
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customSiteTitle: 'Wallet System API',
  swaggerOptions: { persistAuthorization: true },
}))
app.get('/api-docs.json', (req, res) => res.json(swaggerSpec))

// ── Health Endpoints
app.get('/health', (req, res) => {
  res.status(200).json({ success: true, message: 'Service is healthy', timestamp: new Date().toISOString() })
})

app.get('/ready', async (req, res) => {
  const { pool } = require('./config/db.config')
  try {
    await pool.query('SELECT 1')
    res.status(200).json({ success: true, message: 'Service is ready' })
  } catch {
    res.status(503).json({ success: false, message: 'Database not ready' })
  }
})

app.get('/live', (req, res) => {
  res.status(200).json({ success: true, message: 'Service is live' })
})

// ── API Routes
app.use('/api/v1', routes)

// ── 404 + Error Handler
app.use(notFound)
app.use(errorHandler)

module.exports = app
