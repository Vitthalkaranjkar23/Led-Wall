const { pool } = require('../config/db.config')

const createLedgerEntry = async (
  { transactionId, walletId, entryType, amount, balanceAfter },
  executor = pool
) => {
  const query = `
    INSERT INTO ledger_entries (transaction_id, wallet_id, entry_type, amount, balance_after)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING *
  `
  const { rows } = await executor.query(query, [transactionId, walletId, entryType, amount, balanceAfter])
  return rows[0]
}

const findByWalletId = async (walletId, { limit = 50, offset = 0 } = {}, executor = pool) => {
  const query = `
    SELECT le.*, t.type as tx_type, t.description as tx_description, t.reference_id
    FROM ledger_entries le
    JOIN transactions t ON t.id = le.transaction_id
    WHERE le.wallet_id = $1
    ORDER BY le.created_at DESC
    LIMIT $2 OFFSET $3
  `
  const { rows } = await executor.query(query, [walletId, limit, offset])
  return rows
}

module.exports = { createLedgerEntry, findByWalletId }
