const { Pool } = require('pg')
require('dotenv').config()

const useSsl =
  process.env.DB_SSL === 'true' ||
  (Boolean(process.env.DATABASE_URL) && process.env.DB_SSL !== 'false')

const poolConfig = process.env.DATABASE_URL
  ? {
      connectionString: process.env.DATABASE_URL,
      ssl: useSsl ? { rejectUnauthorized: false } : false,
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    }
  : {
      host: process.env.DB_HOST,
      port: process.env.DB_PORT,
      database: process.env.DB_NAME,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      ssl: useSsl ? { rejectUnauthorized: false } : false,
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    }

const pool = new Pool(poolConfig)

const logger = require('../utils/logger')

pool.on('error', (err) => {
  logger.error('Unexpected error on idle PostgreSQL client', { error: err.message })
  process.exit(1)
})

const connectDB = async () => {
  try {
    const client = await pool.connect()
    logger.info('PostgreSQL connected successfully')
    client.release()
  } catch (error) {
    logger.error('Failed to connect to PostgreSQL', { error: error.message })
    process.exit(1)
  }
}

module.exports = { pool, connectDB }
