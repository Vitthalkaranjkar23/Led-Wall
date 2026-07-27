const { getRedisClient } = require('../config/redis.config')
const { redis: redisConfig } = require('../config/app.config')
const logger = require('./logger')

const safeExec = async (fn) => {
  try {
    const client = getRedisClient()
    if (client.status !== 'ready') return null
    return await fn(client)
  } catch (err) {
    logger.warn('Cache operation failed', { error: err.message })
    return null
  }
}

const get = (key) => safeExec((c) => c.get(key).then((v) => (v ? JSON.parse(v) : null)))

const set = (key, value, ttl) =>
  safeExec((c) => c.set(key, JSON.stringify(value), 'EX', ttl))

const del = (key) => safeExec((c) => c.del(key))

const userKey = (userId) => `user:${userId}`
const walletKey = (userId) => `wallet:${userId}`

const getCachedUser = (userId) => get(userKey(userId))
const setCachedUser = (userId, data) => set(userKey(userId), data, redisConfig.ttl.user)
const invalidateUserCache = (userId) => del(userKey(userId))

const getCachedWallet = (userId) => get(walletKey(userId))
const setCachedWallet = (userId, data) => set(walletKey(userId), data, redisConfig.ttl.wallet)
const invalidateWalletCache = (userId) => del(walletKey(userId))

module.exports = {
  get,
  set,
  del,
  getCachedUser,
  setCachedUser,
  invalidateUserCache,
  getCachedWallet,
  setCachedWallet,
  invalidateWalletCache,
}
