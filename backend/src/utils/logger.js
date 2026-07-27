const winston = require('winston')
const { env } = require('../config/app.config')

const { combine, timestamp, errors, json, colorize, simple } = winston.format

const transports = []

if (env === 'production') {
  transports.push(
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' })
  )
} else {
  transports.push(
    new winston.transports.Console({
      format: combine(colorize(), simple()),
    })
  )
}

const logger = winston.createLogger({
  level: env === 'production' ? 'info' : 'debug',
  format: combine(timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }), errors({ stack: true }), json()),
  defaultMeta: { service: 'wallet-system' },
  transports,
})

// Morgan-compatible stream
logger.stream = {
  write: (message) => logger.http(message.trim()),
}

module.exports = logger
