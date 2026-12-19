require('dotenv').config()

const { validateEnv } = require('./src/config/env.validator')
validateEnv()

const app = require('./src/app')
const { connectDB } = require('./src/config/db.config')
const { initDatabase } = require('./src/database/init')
const { connectRedis } = require('./src/config/redis.config')
const { startConsumer } = require('./src/kafka/consumer')
const { port } = require('./src/config/app.config')
const logger = require('./src/utils/logger')

const startServer = async () => {
  await connectDB()
  await initDatabase()
  await connectRedis()
  await startConsumer()

  const server = app.listen(port, () => {
    logger.info(`Server running on port ${port}`)
    logger.info(`Swagger docs: http://localhost:${port}/api-docs`)
  })

  // Graceful shutdown
  const shutdown = async (signal) => {
    logger.info(`${signal} received — shutting down gracefully`)
    server.close(async () => {
      const { stopConsumer } = require('./src/kafka/consumer')
      const { disconnectProducer } = require('./src/kafka/producer')
      const { getRedisClient } = require('./src/config/redis.config')

      await stopConsumer().catch(() => {})
      await disconnectProducer().catch(() => {})
      await getRedisClient().quit().catch(() => {})

      logger.info('Shutdown complete')
      process.exit(0)
    })
  }

  process.on('SIGTERM', () => shutdown('SIGTERM'))
  process.on('SIGINT', () => shutdown('SIGINT'))
}

startServer().catch((err) => {
  logger.error(`Failed to start server: ${err.message}`)
  process.exit(1)
})
