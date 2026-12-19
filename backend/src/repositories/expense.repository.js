const { pool } = require('../config/db.config')

const createExpense = async ({ payerId, totalAmount, personalShare, category, description, receiptUrl }, executor = pool) => {
  const query = `
    INSERT INTO expenses (payer_id, total_amount, personal_share, category, description, receipt_url)
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING *
  `
  const { rows } = await executor.query(query, [payerId, totalAmount, personalShare, category || 'Other', description || null, receiptUrl || null])
  return rows[0]
}

const createExpenseSplit = async ({ expenseId, userId, amountOwed }, executor = pool) => {
  const query = `
    INSERT INTO expense_splits (expense_id, user_id, amount_owed)
    VALUES ($1, $2, $3)
    RETURNING *
  `
  const { rows } = await executor.query(query, [expenseId, userId, amountOwed])
  return rows[0]
}

const findExpenseById = async (expenseId, executor = pool) => {
  const query = `
    SELECT e.*, u.name as payer_name, u.email as payer_email
    FROM expenses e
    JOIN users u ON u.id = e.payer_id
    WHERE e.id = $1
  `
  const { rows } = await executor.query(query, [expenseId])
  return rows[0] || null
}

const findSplitsByExpenseId = async (expenseId, executor = pool) => {
  const query = `
    SELECT es.*, u.name as user_name, u.email as user_email
    FROM expense_splits es
    JOIN users u ON u.id = es.user_id
    WHERE es.expense_id = $1
  `
  const { rows } = await executor.query(query, [expenseId])
  return rows
}

const findSplitByIdForUpdate = async (splitId, executor = pool) => {
  const query = `
    SELECT es.*, e.payer_id, e.total_amount, e.personal_share, e.category, e.description
    FROM expense_splits es
    JOIN expenses e ON e.id = es.expense_id
    WHERE es.id = $1
    FOR UPDATE OF es
  `
  const { rows } = await executor.query(query, [splitId])
  return rows[0] || null
}

const updateSplitPayment = async ({ splitId, amountPaid, status }, executor = pool) => {
  const query = `
    UPDATE expense_splits
    SET amount_paid = $1, status = $2, updated_at = NOW()
    WHERE id = $3
    RETURNING *
  `
  const { rows } = await executor.query(query, [amountPaid, status, splitId])
  return rows[0]
}

const createReimbursement = async ({ expenseId, expenseSplitId, fromUserId, toUserId, amount, transactionId }, executor = pool) => {
  const query = `
    INSERT INTO reimbursements (expense_id, expense_split_id, from_user_id, to_user_id, amount, transaction_id)
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING *
  `
  const { rows } = await executor.query(query, [expenseId, expenseSplitId, fromUserId, toUserId, amount, transactionId])
  return rows[0]
}

const findExpensesByUser = async (userId, executor = pool) => {
  const query = `
    SELECT DISTINCT e.*, u.name as payer_name, u.email as payer_email
    FROM expenses e
    JOIN users u ON u.id = e.payer_id
    LEFT JOIN expense_splits es ON es.expense_id = e.id
    WHERE e.payer_id = $1 OR es.user_id = $1
    ORDER BY e.created_at DESC
  `
  const { rows } = await executor.query(query, [userId])
  return rows
}

const findPendingReimbursementsOwedToUser = async (userId, executor = pool) => {
  const query = `
    SELECT es.id as split_id, es.expense_id, es.amount_owed, es.amount_paid, (es.amount_owed - es.amount_paid) as pending_amount,
           es.status, e.description, e.category, e.created_at, u.id as debtor_id, u.name as debtor_name, u.email as debtor_email
    FROM expense_splits es
    JOIN expenses e ON e.id = es.expense_id
    JOIN users u ON u.id = es.user_id
    WHERE e.payer_id = $1 AND es.status != 'SETTLED'
    ORDER BY es.created_at DESC
  `
  const { rows } = await executor.query(query, [userId])
  return rows
}

const findPendingReimbursementsOwedByUser = async (userId, executor = pool) => {
  const query = `
    SELECT es.id as split_id, es.expense_id, es.amount_owed, es.amount_paid, (es.amount_owed - es.amount_paid) as pending_amount,
           es.status, e.description, e.category, e.created_at, u.id as creditor_id, u.name as creditor_name, u.email as creditor_email
    FROM expense_splits es
    JOIN expenses e ON e.id = es.expense_id
    JOIN users u ON u.id = e.payer_id
    WHERE es.user_id = $1 AND es.status != 'SETTLED'
    ORDER BY es.created_at DESC
  `
  const { rows } = await executor.query(query, [userId])
  return rows
}

module.exports = {
  createExpense,
  createExpenseSplit,
  findExpenseById,
  findSplitsByExpenseId,
  findSplitByIdForUpdate,
  updateSplitPayment,
  createReimbursement,
  findExpensesByUser,
  findPendingReimbursementsOwedToUser,
  findPendingReimbursementsOwedByUser,
}
