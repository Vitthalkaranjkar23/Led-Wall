const { pool } = require('../config/db.config')
const TransactionModel = require('../models/transaction.model')

const createTransaction = async (
  { walletId, type, amount, balanceAfter, description, relatedWalletId, metadata },
  executor = pool
) => {
  const query = `
    INSERT INTO transactions (wallet_id, type, amount, balance_after, description, related_wallet_id, metadata)
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    RETURNING *
  `
  const { rows } = await executor.query(query, [
    walletId,
    type,
    amount,
    balanceAfter,
    description || null,
    relatedWalletId || null,
    metadata ? JSON.stringify(metadata) : null,
  ])
  return TransactionModel.fromRow(rows[0])
}

const findById = async (id, executor = pool) => {
  const query = 'SELECT * FROM transactions WHERE id = $1'
  const { rows } = await executor.query(query, [id])
  return TransactionModel.fromRow(rows[0])
}

const findByReferenceId = async (referenceId, executor = pool) => {
  const query = 'SELECT * FROM transactions WHERE reference_id = $1'
  const { rows } = await executor.query(query, [referenceId])
  return TransactionModel.fromRow(rows[0])
}

/**
 * Paginated, filterable, sortable transaction history for a wallet
 */
const findByWalletId = async (
  { walletId, page, limit, type, sortBy, sortOrder, startDate, endDate, minAmount, maxAmount },
  executor = pool
) => {
  const offset = (page - 1) * limit
  const params = [walletId]
  const conditions = ['wallet_id = $1']
  let i = 2

  if (type) {
    conditions.push(`type = $${i++}`)
    params.push(type)
  }

  if (startDate) {
    conditions.push(`created_at >= $${i++}`)
    params.push(startDate)
  }

  if (endDate) {
    conditions.push(`created_at <= $${i++}`)
    params.push(endDate)
  }

  if (minAmount !== undefined) {
    conditions.push(`amount >= $${i++}`)
    params.push(minAmount)
  }

  if (maxAmount !== undefined) {
    conditions.push(`amount <= $${i++}`)
    params.push(maxAmount)
  }

  const WHERE = `WHERE ${conditions.join(' AND ')}`

  // Count total
  const countResult = await executor.query(
    `SELECT COUNT(*) FROM transactions ${WHERE}`,
    params
  )
  const total = parseInt(countResult.rows[0].count, 10)

  // Fetch rows
  const ALLOWED_SORT = { created_at: 'created_at', amount: 'amount', type: 'type' }
  const ALLOWED_ORDER = { asc: 'ASC', desc: 'DESC' }
  const safeSort = ALLOWED_SORT[sortBy] || 'created_at'
  const safeOrder = ALLOWED_ORDER[sortOrder] || 'DESC'

  params.push(limit, offset)
  const dataResult = await executor.query(
    `SELECT * FROM transactions ${WHERE}
     ORDER BY ${safeSort} ${safeOrder}
     LIMIT $${i++} OFFSET $${i++}`,
    params
  )

  return {
    rows: dataResult.rows.map(TransactionModel.fromRow),
    total,
  }
}

module.exports = { createTransaction, findById, findByReferenceId, findByWalletId }