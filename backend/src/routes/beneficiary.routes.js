const express = require('express')
const router = express.Router()
const beneficiaryController = require('../controllers/beneficiary.controller')
const authMiddleware = require('../middlewares/auth.middleware')

router.use(authMiddleware)

router.post('/', beneficiaryController.addBeneficiary)
router.get('/', beneficiaryController.getBeneficiaries)
router.delete('/:id', beneficiaryController.removeBeneficiary)

module.exports = router
