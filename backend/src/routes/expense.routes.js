const express = require('express')
const router = express.Router()
const expenseController = require('../controllers/expense.controller')
const authMiddleware = require('../middlewares/auth.middleware')
const validate = require('../middlewares/validate.middleware')
const { createExpenseSchema } = require('../validators/expense.validator')

router.use(authMiddleware)

router.post('/', validate(createExpenseSchema), expenseController.createExpense)
router.get('/', expenseController.getExpenses)
router.get('/reimbursements/pending', expenseController.getPendingReimbursements)
router.post('/reimbursements/:splitId/settle', expenseController.settleReimbursement)

module.exports = router
