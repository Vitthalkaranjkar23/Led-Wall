const walletService = require('../services/wallet.service')
const { validateDeposit } = require('../validators/wallet.validator')
const asyncHandler = require('../utils/asyncHandler')
const ApiError = require('../utils/apiError')

 const getWallet = asyncHandler(async (req, res) => {
   const wallet = await walletService.getWalletByUserId(req.user.id)

   return res.status(200).json({
     success: true,
     data: wallet
   })
 })

const deposit = asyncHandler(async (req, res) => {
  const { amount } = req.body

  const { isValid, errors } = validateDeposit({ amount })
  if (!isValid) {
    throw new ApiError(400, errors.join(', '))
  }

  const wallet = await walletService.deposit(req.user.id, amount)

  return res.status(200).json({
    success: true,
    message: 'Money deposited successfully',
    data: { balance: wallet.balance }
  })
})

module.exports = { getWallet, deposit }