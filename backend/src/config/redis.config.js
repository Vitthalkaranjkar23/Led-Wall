const Redis = require('ioredis')
const { redis: redisConfig } = require('./app.config')
const logger = require('../utils/logger')

let client = null

const getRedisClient = () => {
  if (!client) {
    client = new Redis({
      host: redisConfig.host,
      port: redisConfig.port,
      password: redisConfig.password,
      lazyConnect: true,
      enableOfflineQueue: false,
      maxRetriesPerRequest: 0,
      retryStrategy(times) {
        if (times > 3) {
          return null // Stop retrying after 3 attempts if Redis is down
        }
        return Math.min(times * 200, 2000)
      },
    })

    client.on('connect', () => logger.info('Redis connected'))
    client.on('error', (err) => logger.error('Redis error', { error: err.message }))
    client.on('close', () => logger.warn('Redis connection closed'))
  }
  return client
}

const connectRedis = async () => {
  try {
    const redis = getRedisClient()
    await redis.connect()
  } catch (err) {
    logger.warn('Redis unavailable — caching disabled', { error: err.message })
    if (client) {
      client.disconnect()
    }
  }
}

module.exports = { getRedisClient, connectRedis }
