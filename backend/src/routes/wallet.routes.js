const express = require("express")
const router = express.Router()
const walletController = require('../controllers/wallet.controller')

const authMiddleware = require('../middlewares/auth.middleware')

router.get('/', authMiddleware, walletController.getWallet)
router.post('/deposit', authMiddleware, walletController.deposit)

module.exports = router