const { z } = require('zod')

const createOrderSchema = z.object({
  amount: z
    .number({ invalid_type_error: 'Amount must be a number' })
    .positive('Amount must be greater than 0')
    .multipleOf(0.01),
  currency: z.string().length(3).default('INR'),
  description: z.string().trim().max(255).optional(),
})

const verifyPaymentSchema = z.object({
  order_id: z.string().uuid('Invalid order ID'),
  provider_payment_id: z.string().min(1, 'Provider payment ID is required'),
  provider_signature: z.string().optional(),
})

module.exports = { createOrderSchema, verifyPaymentSchema }
