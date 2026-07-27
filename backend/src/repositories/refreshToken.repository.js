const { pool } = require('../config/db.config')
const RefreshTokenModel = require('../models/refreshToken.model')

const createRefreshToken = async ({ userId, token, expiresAt }, executor = pool) => {
  const query = `
    INSERT INTO refresh_tokens (user_id, token, expires_at)
    VALUES ($1, $2, $3)
    RETURNING *
  `
  const { rows } = await executor.query(query, [userId, token, expiresAt])
  return RefreshTokenModel.fromRow(rows[0])
}

const findByToken = async (token, executor = pool) => {
  const query = 'SELECT * FROM refresh_tokens WHERE token = $1'
  const { rows } = await executor.query(query, [token])
  return RefreshTokenModel.fromRow(rows[0])
}

const revokeToken = async (token, executor = pool) => {
  const query = `
    UPDATE refresh_tokens SET is_revoked = TRUE
    WHERE token = $1
  `
  await executor.query(query, [token])
}

const revokeAllUserTokens = async (userId, executor = pool) => {
  const query = `
    UPDATE refresh_tokens SET is_revoked = TRUE
    WHERE user_id = $1 AND is_revoked = FALSE
  `
  await executor.query(query, [userId])
}

const deleteExpired = async (executor = pool) => {
  await executor.query('DELETE FROM refresh_tokens WHERE expires_at < NOW()')
}

module.exports = { createRefreshToken, findByToken, revokeToken, revokeAllUserTokens, deleteExpired }
