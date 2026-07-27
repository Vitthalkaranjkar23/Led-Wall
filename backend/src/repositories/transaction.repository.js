const { pool } = require('../config/db.config')
const TransactionModel = require('../models/transaction.model')

const createTransaction = async ({ walletId, type, amount, balanceAfter }, executor = pool) => {
  const query = `
    INSERT INTO transactions (wallet_id, type, amount, balance_after)
    VALUES ($1, $2, $3, $4)
    RETURNING id, wallet_id, type, amount, balance_after, created_at
  `
  const { rows } = await executor.query(query, [walletId, type, amount, balanceAfter])
  return TransactionModel.fromRow(rows[0])
}

module.exports = { createTransaction }