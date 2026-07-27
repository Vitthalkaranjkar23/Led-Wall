const transactionRepository = require('../repositories/transaction.repository')
const walletRepository = require('../repositories/wallet.repository')
const ApiError = require('../utils/apiError')

const getTransactionHistory = async (userId, filters) => {
  const wallet = await walletRepository.findByUserId(userId)
  if (!wallet) throw new ApiError(404, 'Wallet not found')

  const { page, limit, type, sort_by, sort_order, start_date, end_date, min_amount, max_amount } = filters

  const { rows, total } = await transactionRepository.findByWalletId({
    walletId: wallet.id,
    page,
    limit,
    type,
    sortBy: sort_by,
    sortOrder: sort_order,
    startDate: start_date,
    endDate: end_date,
    minAmount: min_amount,
    maxAmount: max_amount,
  })

  const totalPages = Math.ceil(total / limit)

  return {
    data: rows.map((t) => t.toSafeObject()),
    meta: { page, limit, total, totalPages },
  }
}

const getTransactionById = async (userId, transactionId) => {
  const wallet = await walletRepository.findByUserId(userId)
  if (!wallet) throw new ApiError(404, 'Wallet not found')

  const transaction = await transactionRepository.findById(transactionId)
  if (!transaction) throw new ApiError(404, 'Transaction not found')
  if (transaction.wallet_id !== wallet.id) throw new ApiError(403, 'Access denied to this transaction')

  return transaction.toSafeObject()
}

module.exports = { getTransactionHistory, getTransactionById }
