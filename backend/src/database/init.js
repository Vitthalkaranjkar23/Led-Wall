const fs = require('fs')
const path = require('path')
const { pool } = require('../config/db.config')
const logger = require('../utils/logger')

const initDatabase = async () => {
  try {
    const schemaPath = path.join(__dirname, 'schema.sql')
    const schema = fs.readFileSync(schemaPath, 'utf8')
    await pool.query(schema)
    logger.info('Database schema initialized successfully')
  } catch (error) {
    logger.error('Failed to initialize database schema', { error: error.message })
    if (process.env.NODE_ENV === 'test') {
      throw error
    }
    process.exit(1)
  }
}

module.exports = { initDatabase }
