const fs = require('fs')
const path = require('path')
const { pool } = require('../config/db.config')

const initDatabase = async () => {
  try {
    const schemaPath = path.join(__dirname, 'schema.sql')
    const schema = fs.readFileSync(schemaPath, 'utf8')
    await pool.query(schema)
    console.log('Database schema initialized (users table ready)')
  } catch (error) {
    console.error('Failed to initialize database schema:', error.message)
    process.exit(1)
  }
}

module.exports = { initDatabase }
