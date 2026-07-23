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

pool.on('error', (err) => {
  console.error('Unexpected error on idle PostgreSQL client', err)
  process.exit(1)
})

const connectDB = async () => {
  try {
    const client = await pool.connect()
    console.log('PostgreSQL connected successfully')
    client.release()
  } catch (error) {
    console.error('Failed to connect to PostgreSQL:', error.message)
    process.exit(1)
  }
}

module.exports = { pool, connectDB }
