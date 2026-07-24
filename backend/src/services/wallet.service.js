const walletRepository = require('../repositories/wallet.repository')

const ApiError = require('../utils/apiError')

const getWalletByUserId = async(userId) => {
    const wallet = await walletRepository.findByUserId(userId)
    if(!wallet){
        throw new ApiError(404, 'Wallet not found')
    }
    return wallet.toSafeObject()
}

module.exports = {getWalletByUserId}