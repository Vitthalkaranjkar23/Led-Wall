const transactionService = require('../services/transaction.service')
const asyncHandler = require('../utils/asyncHandler')
const { sendSuccess } = require('../utils/responseHelper')

const getHistory = asyncHandler(async (req, res) => {
  const result = await transactionService.getTransactionHistory(req.user.id, req.query)
  return sendSuccess(res, { data: result.data, meta: result.meta })
})

const getById = asyncHandler(async (req, res) => {
  const transaction = await transactionService.getTransactionById(req.user.id, req.params.id)
  return sendSuccess(res, { data: { transaction } })
})

module.exports = { getHistory, getById }
