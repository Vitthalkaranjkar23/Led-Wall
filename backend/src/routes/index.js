const express = require('express')
const router = express.Router()
const authRoutes = require('./auth.routes')
const walletRoutes = require('./wallet.routes')
const transactionRoutes = require('./transaction.routes')
const notificationRoutes = require('./notification.routes')
const paymentRoutes = require('./payment.routes')

router.use('/auth', authRoutes)
router.use('/wallet', walletRoutes)
router.use('/transactions', transactionRoutes)
router.use('/notifications', notificationRoutes)
router.use('/payments', paymentRoutes)

module.exports = router
