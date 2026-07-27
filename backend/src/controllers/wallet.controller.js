const walletService = require('../services/wallet.service')
const asyncHandler = require('../utils/asyncHandler')
const { sendSuccess } = require('../utils/responseHelper')
const HTTP_STATUS = require('../utils/httpStatus')

const buildMeta = (req) => ({
  ipAddress: req.ip,
  userAgent: req.headers['user-agent'],
})

const getWallet = asyncHandler(async (req, res) => {
  const wallet = await walletService.getWalletByUserId(req.user.id)
  return sendSuccess(res, { data: { wallet } })
})

const getWalletStatus = asyncHandler(async (req, res) => {
  const status = await walletService.getWalletStatus(req.user.id)
  return sendSuccess(res, { data: status })
})

const deposit = asyncHandler(async (req, res) => {
  const { amount, description } = req.body
  const result = await walletService.deposit(req.user.id, { amount, description }, buildMeta(req))
  return sendSuccess(res, { message: 'Deposit successful', data: result })
})

const withdraw = asyncHandler(async (req, res) => {
  const { amount, description } = req.body
  const result = await walletService.withdraw(req.user.id, { amount, description }, buildMeta(req))
  return sendSuccess(res, { message: 'Withdrawal successful', data: result })
})

const transfer = asyncHandler(async (req, res) => {
  const { recipient_wallet_id, amount, description } = req.body
  const result = await walletService.transfer(
    req.user.id,
    { recipientWalletId: recipient_wallet_id, amount, description },
    buildMeta(req)
  )
  return sendSuccess(res, { message: 'Transfer successful', data: result })
})

const freezeWallet = asyncHandler(async (req, res) => {
  const wallet = await walletService.freezeWallet(req.user.id, buildMeta(req))
  return sendSuccess(res, { message: 'Wallet frozen', data: { wallet } })
})

const unfreezeWallet = asyncHandler(async (req, res) => {
  const wallet = await walletService.unfreezeWallet(req.user.id, buildMeta(req))
  return sendSuccess(res, { message: 'Wallet unfrozen', data: { wallet } })
})

module.exports = { getWallet, getWalletStatus, deposit, withdraw, transfer, freezeWallet, unfreezeWallet }