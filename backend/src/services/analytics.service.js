const { pool } = require('../config/db.config')
const walletRepository = require('../repositories/wallet.repository')

const getMonthlyAnalytics = async (userId, month, year) => {
  const targetDate = new Date()
  const m = month ? parseInt(month, 10) : targetDate.getMonth() + 1
  const y = year ? parseInt(year, 10) : targetDate.getFullYear()

  const startDate = `${y}-${String(m).padStart(2, '0')}-01 00:00:00`
  const endDate = new Date(y, m, 0, 23, 59, 59).toISOString()

  // 1. Fetch user's wallet
  const wallet = await walletRepository.findByUserId(userId)
  const walletId = wallet ? wallet.id : null

  // 2. Fetch expenses created by user in this month
  const expensesQuery = `
    SELECT id, total_amount, personal_share, category, description, created_at
    FROM expenses
    WHERE payer_id = $1 AND created_at >= $2 AND created_at <= $3
  `
  const { rows: userExpenses } = await pool.query(expensesQuery, [userId, startDate, endDate])

  let totalPaidOutForExpenses = 0
  let personalShareExpenses = 0

  userExpenses.forEach((e) => {
    totalPaidOutForExpenses += Number(e.total_amount)
    personalShareExpenses += Number(e.personal_share)
  })

  const paidOnBehalfOfOthers = totalPaidOutForExpenses - personalShareExpenses

  // 3. Fetch splits status for expenses created by user
  const splitsQuery = `
    SELECT es.amount_owed, es.amount_paid, es.status
    FROM expense_splits es
    JOIN expenses e ON e.id = es.expense_id
    WHERE e.payer_id = $1 AND e.created_at >= $2 AND e.created_at <= $3
  `
  const { rows: splitsForMyExpenses } = await pool.query(splitsQuery, [userId, startDate, endDate])

  let pendingReimbursements = 0
  let receivedReimbursements = 0

  splitsForMyExpenses.forEach((s) => {
    receivedReimbursements += Number(s.amount_paid)
    pendingReimbursements += Number(s.amount_owed) - Number(s.amount_paid)
  })

  // 4. Direct transactions out (non-expense transfers, withdrawals)
  let directOut = 0
  let totalIncome = 0

  if (walletId) {
    const txQuery = `
      SELECT type, amount, created_at
      FROM transactions
      WHERE wallet_id = $1 AND created_at >= $2 AND created_at <= $3
    `
    const { rows: txs } = await pool.query(txQuery, [walletId, startDate, endDate])

    txs.forEach((t) => {
      const amt = Number(t.amount)
      if (t.type === 'TRANSFER_DEBIT' || t.type === 'WITHDRAWAL') {
        directOut += amt
      } else if (t.type === 'DEPOSIT' || t.type === 'TRANSFER_CREDIT' || t.type === 'REIMBURSEMENT_RECEIVED') {
        totalIncome += amt
      }
    })
  }

  const actualPersonalSpending = personalShareExpenses + directOut
  const totalOutgoing = totalPaidOutForExpenses + directOut
  const netCashFlow = totalIncome - totalOutgoing

  // 5. Category breakdown for personal spending
  const categoryMap = {}
  userExpenses.forEach((e) => {
    const cat = e.category || 'Other'
    categoryMap[cat] = (categoryMap[cat] || 0) + Number(e.personal_share)
  })

  const categoryBreakdown = Object.keys(categoryMap).map((cat) => ({
    category: cat,
    amount: Number(categoryMap[cat].toFixed(2)),
  }))

  // 6. Daily trend data
  const trendQuery = `
    SELECT DATE_TRUNC('day', created_at) as date,
           SUM(CASE WHEN type IN ('TRANSFER_DEBIT', 'WITHDRAWAL') THEN amount ELSE 0 END) as outgoing,
           SUM(CASE WHEN type IN ('DEPOSIT', 'TRANSFER_CREDIT', 'REIMBURSEMENT_RECEIVED') THEN amount ELSE 0 END) as income
    FROM transactions
    WHERE wallet_id = $1 AND created_at >= $2 AND created_at <= $3
    GROUP BY DATE_TRUNC('day', created_at)
    ORDER BY date ASC
  `
  const { rows: trendRows } = walletId
    ? await pool.query(trendQuery, [walletId, startDate, endDate])
    : { rows: [] }

  const dailyTrends = trendRows.map((r) => ({
    date: new Date(r.date).toISOString().split('T')[0],
    outgoing: Number(r.outgoing),
    income: Number(r.income),
  }))

  return {
    month: m,
    year: y,
    summary: {
      total_outgoing: Number(totalOutgoing.toFixed(2)),
      actual_personal_spending: Number(actualPersonalSpending.toFixed(2)),
      paid_on_behalf_of_others: Number(paidOnBehalfOfOthers.toFixed(2)),
      pending_reimbursements: Number(pendingReimbursements.toFixed(2)),
      received_reimbursements: Number(receivedReimbursements.toFixed(2)),
      total_income: Number(totalIncome.toFixed(2)),
      net_cash_flow: Number(netCashFlow.toFixed(2)),
    },
    category_breakdown: categoryBreakdown,
    daily_trends: dailyTrends,
  }
}

module.exports = { getMonthlyAnalytics }
