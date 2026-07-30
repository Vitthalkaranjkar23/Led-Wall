const rateLimit = require('express-rate-limit')
const { rateLimit: rateLimitConfig } = require('../config/app.config')
const HTTP_STATUS = require('../utils/httpStatus')

const buildHandler = (message) => (req, res) => {
  res.status(HTTP_STATUS.TOO_MANY_REQUESTS).json({
    success: false,
    message,
  })
}

const globalLimiter = rateLimit({
  windowMs: rateLimitConfig.windowMs,
  max: rateLimitConfig.max,
  standardHeaders: true,
  legacyHeaders: false,
  handler: buildHandler('Too many requests, please try again later'),
})

const authLimiter = rateLimit({
  windowMs: rateLimitConfig.windowMs,
  max: rateLimitConfig.authMax,
  standardHeaders: true,
  legacyHeaders: false,
  handler: buildHandler('Too many authentication attempts, please try again later'),
})

const strictLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  handler: buildHandler('Too many requests on this endpoint, please slow down'),
})

module.exports = { globalLimiter, authLimiter, strictLimiter }
