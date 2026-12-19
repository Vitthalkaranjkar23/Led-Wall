const expenseService = require('../services/expense.service')
const asyncHandler = require('../utils/asyncHandler')
const ApiResponse = require('../utils/apiResponse')

const createExpense = asyncHandler(async (req, res) => {
  const result = await expenseService.createExpense(req.user.id, req.body)
  return res.status(201).json(ApiResponse.success(result, 'Expense split created successfully'))
})

const getExpenses = asyncHandler(async (req, res) => {
  const expenses = await expenseService.getExpenses(req.user.id)
  return res.json(ApiResponse.success(expenses, 'Expenses retrieved successfully'))
})

const getPendingReimbursements = asyncHandler(async (req, res) => {
  const data = await expenseService.getPendingReimbursements(req.user.id)
  return res.json(ApiResponse.success(data, 'Pending reimbursements retrieved successfully'))
})

const settleReimbursement = asyncHandler(async (req, res) => {
  const result = await expenseService.settleReimbursement(req.user.id, { splitId: req.params.splitId })
  return res.json(ApiResponse.success(result, 'Reimbursement settled successfully via wallet transfer'))
})

module.exports = {
  createExpense,
  getExpenses,
  getPendingReimbursements,
  settleReimbursement,
}
