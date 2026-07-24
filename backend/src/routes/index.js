const express = require('express')
const router = express.Router()
const authRoutes = require('./auth.routes')
const walletRoutes = require('./wallet.routes')

router.use('/auth', authRoutes)
router.use('/wallet', walletRoutes)
module.exports = router
