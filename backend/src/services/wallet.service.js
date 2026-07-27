const walletRepository = require('../repositories/wallet.repository')
const transactionRepository = require('../repositories/transaction.repository')
const ApiError = require('../utils/apiError')
const withTransaction = require('../utils/withTransaction')

 const getWalletByUserId = async (userId) => {
   const wallet = await walletRepository.findByUserId(userId)
   if (!wallet) {
     throw new ApiError(404, 'Wallet not found')
   }
   return wallet.toSafeObject()
 }

const deposit = async (userId, amount) => {
  const updatedWallet = await withTransaction(async (client) => {
    const wallet = await walletRepository.findByUserIdForUpdate(userId, client)
    if (!wallet) {
      throw new ApiError(404, 'Wallet not found')
    }

    if (wallet.status !== 'ACTIVE') {
      throw new ApiError(400, 'Wallet is not active')
    }

    const newBalance = Number(wallet.balance) + Number(amount)

    await transactionRepository.createTransaction(
      {
        walletId: wallet.id,
        type: 'DEPOSIT',
        amount,
        balanceAfter: newBalance
      },
      client
    )

    return walletRepository.updateBalance(
      { walletId: wallet.id, newBalance },
      client
    )
  })

  return updatedWallet.toSafeObject()
}

module.exports = { getWalletByUserId, deposit }