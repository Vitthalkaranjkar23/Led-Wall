const express = require('express')
const router = express.Router()
const paymentController = require('../controllers/payment.controller')
const authMiddleware = require('../middlewares/auth.middleware')
const idempotencyMiddleware = require('../middlewares/idempotency.middleware')
const validate = require('../middlewares/validate.middleware')
const { strictLimiter } = require('../middlewares/rateLimiter.middleware')
const { createOrderSchema, verifyPaymentSchema } = require('../validators/payment.validator')

/**
 * @openapi
 * /payments/create-order:
 *   post:
 *     tags: [Payments]
 *     summary: Create a payment order (provider-agnostic)
 *     description: |
 *       Creates an order via the configured payment provider (mock/razorpay/stripe).
 *       Change provider by setting PAYMENT_PROVIDER env var — zero code changes needed.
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
 *               amount: { type: number, example: 1000.00 }
 *               currency: { type: string, default: INR }
 *               description: { type: string }
 *     responses:
 *       201:
 *         description: Payment order created
 *         content:
 *           application/json:
 *             schema:
 *               properties:
 *                 data:
 *                   properties:
 *                     order: { $ref: '#/components/schemas/PaymentOrder' }
 */
router.post(
  '/create-order',
  authMiddleware,
  idempotencyMiddleware,
  strictLimiter,
  validate(createOrderSchema),
  paymentController.createOrder
)

/**
 * @openapi
 * /payments/verify:
 *   post:
 *     tags: [Payments]
 *     summary: Verify a payment and credit wallet
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [order_id, provider_payment_id]
 *             properties:
 *               order_id: { type: string, format: uuid }
 *               provider_payment_id: { type: string }
 *               provider_signature: { type: string }
 *     responses:
 *       200:
 *         description: Payment verified and wallet credited
 *       400:
 *         description: Verification failed or already processed
 */
router.post('/verify', authMiddleware, validate(verifyPaymentSchema), paymentController.verify)

/**
 * @openapi
 * /payments/webhook:
 *   post:
 *     tags: [Payments]
 *     summary: Webhook endpoint for payment provider callbacks
 *     description: Called by the payment provider server — validates signature internally
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Webhook received
 */
router.post('/webhook', paymentController.webhook)

module.exports = router
