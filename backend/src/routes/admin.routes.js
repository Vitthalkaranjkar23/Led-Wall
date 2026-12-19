const express = require('express')
const router = express.Router()
const adminController = require('../controllers/admin.controller')
const authMiddleware = require('../middlewares/auth.middleware')
const { requireRole } = require('../middlewares/auth.middleware')

router.use(authMiddleware)
router.use(requireRole('ADMIN'))

router.get('/stats', adminController.getStats)
router.get('/health', adminController.getHealth)
router.get('/users', adminController.getUsers)

module.exports = router
