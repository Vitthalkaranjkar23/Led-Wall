const express = require('express')
const router = express.Router()
const walletController = require('../controllers/wallet.controller')
const authMiddleware = require('../middlewares/auth.middleware')
const validate = require('../middlewares/validate.middleware')
const idempotencyMiddleware = require('../middlewares/idempotency.middleware')
const { strictLimiter } = require('../middlewares/rateLimiter.middleware')
const { depositSchema, withdrawSchema, transferSchema } = require('../validators/wallet.validator')

/**
 * @openapi
 * /wallet:
 *   get:
 *     tags: [Wallet]
 *     summary: Get current user's wallet
 *     responses:
 *       200:
 *         description: Wallet details
 *         content:
 *           application/json:
 *             schema:
 *               properties:
 *                 data:
 *                   properties:
 *                     wallet: { $ref: '#/components/schemas/Wallet' }
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.get('/', authMiddleware, walletController.getWallet)

/**
 * @openapi
 * /wallet/status:
 *   get:
 *     tags: [Wallet]
 *     summary: Get wallet status (ACTIVE / FROZEN)
 *     responses:
 *       200:
 *         description: Wallet status
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               data: { status: ACTIVE, frozen_at: null }
 */
router.get('/status', authMiddleware, walletController.getWalletStatus)

/**
 * @openapi
 * /wallet/deposit:
 *   post:
 *     tags: [Wallet]
 *     summary: Deposit money into wallet
 *     description: Idempotent — include `Idempotency-Key` header to safely retry.
 *     parameters:
 *       - in: header
 *         name: Idempotency-Key
 *         required: true
 *         schema: { type: string, format: uuid }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [amount]
 *             properties:
 *               amount: { type: number, example: 500.00 }
 *               description: { type: string, example: 'Top up' }
 *     responses:
 *       200:
 *         description: Deposit successful
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Deposit successful
 *               data:
 *                 balance: 1500.00
 *                 transaction: { id: 1, type: DEPOSIT, amount: 500.00 }
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 */
router.post('/deposit', authMiddleware, idempotencyMiddleware, validate(depositSchema), walletController.deposit)

/**
 * @openapi
 * /wallet/withdraw:
 *   post:
 *     tags: [Wallet]
 *     summary: Withdraw money from wallet
 *     description: Idempotent — include `Idempotency-Key` header to safely retry.
 *     parameters:
 *       - in: header
 *         name: Idempotency-Key
 *         required: true
 *         schema: { type: string, format: uuid }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [amount]
 *             properties:
 *               amount: { type: number, example: 200.00 }
 *               description: { type: string }
 *     responses:
 *       200:
 *         description: Withdrawal successful
 *       400:
 *         description: Insufficient balance or wallet not active
 */
router.post('/withdraw', authMiddleware, idempotencyMiddleware, validate(withdrawSchema), walletController.withdraw)

/**
 * @openapi
 * /wallet/transfer:
 *   post:
 *     tags: [Wallet]
 *     summary: Transfer money to another wallet
 *     description: |
 *       ACID transfer using PostgreSQL transactions with SELECT FOR UPDATE.
 *       Idempotent — include `Idempotency-Key` header to safely retry.
 *     parameters:
 *       - in: header
 *         name: Idempotency-Key
 *         required: true
 *         schema: { type: string, format: uuid }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [recipient_wallet_id, amount]
 *             properties:
 *               recipient_wallet_id: { type: integer, example: 2 }
 *               amount: { type: number, example: 100.00 }
 *               description: { type: string }
 *     responses:
 *       200:
 *         description: Transfer successful
 *       400:
 *         description: Insufficient balance / wallet not active / self-transfer
 */
router.post('/transfer', authMiddleware, idempotencyMiddleware, strictLimiter, validate(transferSchema), walletController.transfer)

/**
 * @openapi
 * /wallet/freeze:
 *   patch:
 *     tags: [Wallet]
 *     summary: Freeze wallet — prevents all transactions
 *     responses:
 *       200:
 *         description: Wallet frozen
 *       400:
 *         description: Already frozen
 */
router.patch('/freeze', authMiddleware, walletController.freezeWallet)

/**
 * @openapi
 * /wallet/unfreeze:
 *   patch:
 *     tags: [Wallet]
 *     summary: Unfreeze wallet — restores transaction ability
 *     responses:
 *       200:
 *         description: Wallet unfrozen
 *       400:
 *         description: Wallet is not frozen
 */
router.patch('/unfreeze', authMiddleware, walletController.unfreezeWallet)

module.exports = router