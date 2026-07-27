const { pool } = require('../config/db.config')
const WalletModel = require('../models/wallet.model')

const createWallet = async ({ userId }, executor = pool) => {
  const query = `
    INSERT INTO wallets (user_id)
    VALUES ($1)
    RETURNING *
  `
  const { rows } = await executor.query(query, [userId])
  return WalletModel.fromRow(rows[0])
}

const findByUserId = async (userId, executor = pool) => {
  const query = 'SELECT * FROM wallets WHERE user_id = $1 AND deleted_at IS NULL'
  const { rows } = await executor.query(query, [userId])
  return WalletModel.fromRow(rows[0])
}

const findByUserIdForUpdate = async (userId, executor = pool) => {
  const query = 'SELECT * FROM wallets WHERE user_id = $1 AND deleted_at IS NULL FOR UPDATE'
  const { rows } = await executor.query(query, [userId])
  return WalletModel.fromRow(rows[0])
}

const findById = async (id, executor = pool) => {
  const query = 'SELECT * FROM wallets WHERE id = $1 AND deleted_at IS NULL'
  const { rows } = await executor.query(query, [id])
  return WalletModel.fromRow(rows[0])
}

const findByIdForUpdate = async (id, executor = pool) => {
  const query = 'SELECT * FROM wallets WHERE id = $1 AND deleted_at IS NULL FOR UPDATE'
  const { rows } = await executor.query(query, [id])
  return WalletModel.fromRow(rows[0])
}

const updateBalance = async ({ walletId, newBalance }, executor = pool) => {
  const query = `
    UPDATE wallets
    SET balance = $1, updated_at = NOW()
    WHERE id = $2
    RETURNING *
  `
  const { rows } = await executor.query(query, [newBalance, walletId])
  return WalletModel.fromRow(rows[0])
}

const updateStatus = async ({ walletId, status, frozenAt }, executor = pool) => {
  const query = `
    UPDATE wallets
    SET status = $1, frozen_at = $2, updated_at = NOW()
    WHERE id = $3
    RETURNING *
  `
  const { rows } = await executor.query(query, [status, frozenAt || null, walletId])
  return WalletModel.fromRow(rows[0])
}

module.exports = {
  createWallet,
  findByUserId,
  findByUserIdForUpdate,
  findById,
  findByIdForUpdate,
  updateBalance,
  updateStatus,
}
