const {pool} = require('../config/db.config')

const WalletModel = require('../models/wallet.model')

const createWallet = async({userId}, executor = pool) => {

    const query = `
        INSERT INTO wallets (user_id)
        VALUES ($1)
        RETURNING id, user_id, balance, currency, status, created_at
    `

    const {rows} = await executor.query(query, [userId])
    return WalletModel.fromRow(rows[0])

}

const findByUserId = async(userId, executor = pool) => {
    const query = `SELECT * FROM wallets WHERE user_id = $1`
    const {rows} = await executor.query(query, [userId])
    return WalletModel.fromRow(rows[0])
}

const findByUserIdForUpdate = async (userId, executor = pool) => {
  const query = 'SELECT * FROM wallets WHERE user_id = $1 FOR UPDATE'
  const { rows } = await executor.query(query, [userId])
  return WalletModel.fromRow(rows[0])
}

const updateBalance = async ({ walletId, newBalance }, executor = pool) => {
  const query = `
    UPDATE wallets
    SET balance = $1
    WHERE id = $2
    RETURNING id, user_id, balance, currency, status, created_at
  `
  const { rows } = await executor.query(query, [newBalance, walletId])
  return WalletModel.fromRow(rows[0])
}

 module.exports = { createWallet, findByUserId, findByUserIdForUpdate, updateBalance }
