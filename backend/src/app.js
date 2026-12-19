const express = require('express')
const helmet = require('helmet')
const cors = require('cors')
const morgan = require('morgan')
const swaggerUi = require('swagger-ui-express')

const routes = require('./routes')
const metricsRoutes = require('./routes/metrics.routes')
const swaggerSpec = require('./config/swagger.config')
const notFound = require('./middlewares/notFound.middleware')
const errorHandler = require('./middlewares/errorHandler.middleware')
const { globalLimiter } = require('./middlewares/rateLimiter.middleware')
const { cors: corsConfig } = require('./config/app.config')
const logger = require('./utils/logger')
const { httpRequestDurationMicroseconds } = require('./utils/metrics.service')

const app = express()

// ── Security
app.use(helmet())
app.set('trust proxy', 1)

// ── CORS
const allowedOrigins = (corsConfig.origin || '*')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean)

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
        return callback(null, true)
      }
      return callback(new Error(`CORS blocked for origin: ${origin}`))
    },
    credentials: true,
  })
)

// ── Body Parsers
app.use(express.json({ limit: '10kb' }))
app.use(express.urlencoded({ extended: true, limit: '10kb' }))

// ── HTTP Metrics Middleware
app.use((req, res, next) => {
  const start = Date.now()
  res.on('finish', () => {
    const duration = (Date.now() - start) / 1000
    const route = req.route ? req.route.path : req.path
    httpRequestDurationMicroseconds.observe(
      { method: req.method, route, code: res.statusCode },
      duration
    )
  })
  next()
})

// ── HTTP Logging
app.use(morgan('combined', { stream: logger.stream }))

// ── Global Rate Limiter
app.use(globalLimiter)

// ── Prometheus Metrics Endpoint
app.use('/metrics', metricsRoutes)

// ── Swagger Docs
app.use(
  '/api-docs',
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, {
    customSiteTitle: 'Wallet System API',
    swaggerOptions: { persistAuthorization: true },
  })
)
app.get('/api-docs.json', (req, res) => res.json(swaggerSpec))

// ── Root Endpoint
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'High-Throughput Wallet System API is running',
    docs: '/api-docs',
    health: '/health',
    apiBase: '/api/v1',
  })
})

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
