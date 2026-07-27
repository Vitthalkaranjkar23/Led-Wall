const { pool } = require('../config/db.config')
const UserModel = require('../models/user.model')

const findByEmail = async (email, executor = pool) => {
  const query = 'SELECT * FROM users WHERE email = $1 AND deleted_at IS NULL'
  const { rows } = await executor.query(query, [email])
  return UserModel.fromRow(rows[0])
}

const findById = async (id, executor = pool) => {
  const query = 'SELECT * FROM users WHERE id = $1 AND deleted_at IS NULL'
  const { rows } = await executor.query(query, [id])
  return UserModel.fromRow(rows[0])
}

const createUser = async ({ name, email, hashedPassword, phone }, executor = pool) => {
  const query = `
    INSERT INTO users (name, email, password, phone)
    VALUES ($1, $2, $3, $4)
    RETURNING *
  `
  const { rows } = await executor.query(query, [name, email, hashedPassword, phone || null])
  return UserModel.fromRow(rows[0])
}

const updateProfile = async ({ id, name, phone, avatar_url }, executor = pool) => {
  const query = `
    UPDATE users
    SET name = COALESCE($1, name),
        phone = COALESCE($2, phone),
        avatar_url = COALESCE($3, avatar_url),
        updated_at = NOW()
    WHERE id = $4 AND deleted_at IS NULL
    RETURNING *
  `
  const { rows } = await executor.query(query, [name, phone, avatar_url, id])
  return UserModel.fromRow(rows[0])
}

const updatePassword = async ({ id, hashedPassword }, executor = pool) => {
  const query = `
    UPDATE users
    SET password = $1, updated_at = NOW()
    WHERE id = $2 AND deleted_at IS NULL
    RETURNING id
  `
  const { rows } = await executor.query(query, [hashedPassword, id])
  return rows[0] || null
}

const softDelete = async (id, executor = pool) => {
  const query = `
    UPDATE users SET deleted_at = NOW()
    WHERE id = $1 AND deleted_at IS NULL
  `
  await executor.query(query, [id])
}

module.exports = { findByEmail, findById, createUser, updateProfile, updatePassword, softDelete }
