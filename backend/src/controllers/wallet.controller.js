const walletService = require('../services/wallet.service')
const asyncHandler = require('../utils/asyncHandler')

const getWallet = asyncHandler(async(req,res) => {
    const wallet = await walletService.getWalletByUserId(req.user.id)
    return res.status(200).json({
        success: true,
        data : wallet
    })
})

module.exports = {getWallet}