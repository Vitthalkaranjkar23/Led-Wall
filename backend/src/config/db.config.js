const { Pool } = require('pg')
require('dotenv').config()

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000
})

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
