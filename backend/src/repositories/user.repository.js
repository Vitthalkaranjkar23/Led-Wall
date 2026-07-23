const { pool } = require('../config/db.config')
const UserModel = require('../models/user.model')

const findByEmail = async (email) => {
  const query = 'SELECT * FROM users WHERE email = $1'
  const { rows } = await pool.query(query, [email])
  return UserModel.fromRow(rows[0])
}

const createUser = async ({ name, email, hashedPassword }) => {
  const query = `
    INSERT INTO users (name, email, password)
    VALUES ($1, $2, $3)
    RETURNING id, name, email, created_at
  `
  const { rows } = await pool.query(query, [name, email, hashedPassword])
  return UserModel.fromRow(rows[0])
}

module.exports = {
  findByEmail,
  createUser
}
