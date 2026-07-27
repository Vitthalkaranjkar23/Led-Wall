const { pool } = require('../config/db.config')
const PaymentOrderModel = require('../models/paymentOrder.model')

const createOrder = async ({ userId, walletId, provider, amount, currency, metadata }, executor = pool) => {
  const query = `
    INSERT INTO payment_orders (user_id, wallet_id, provider, amount, currency, metadata)
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING *
  `
  const { rows } = await executor.query(query, [
    userId,
    walletId,
    provider,
    amount,
    currency || 'INR',
    metadata ? JSON.stringify(metadata) : null,
  ])
  return PaymentOrderModel.fromRow(rows[0])
}

const findByOrderId = async (orderId, executor = pool) => {
  const query = 'SELECT * FROM payment_orders WHERE order_id = $1'
  const { rows } = await executor.query(query, [orderId])
  return PaymentOrderModel.fromRow(rows[0])
}

const updateStatus = async ({ orderId, status, metadata }, executor = pool) => {
  const query = `
    UPDATE payment_orders
    SET status = $1,
        metadata = COALESCE($2::jsonb, metadata),
        updated_at = NOW()
    WHERE order_id = $3
    RETURNING *
  `
  const { rows } = await executor.query(query, [
    status,
    metadata ? JSON.stringify(metadata) : null,
    orderId,
  ])
  return PaymentOrderModel.fromRow(rows[0])
}

module.exports = { createOrder, findByOrderId, updateStatus }
