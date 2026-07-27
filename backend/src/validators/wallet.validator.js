const { z } = require('zod')

const positiveAmount = z
  .number({ invalid_type_error: 'Amount must be a number' })
  .positive('Amount must be greater than 0')
  .multipleOf(0.01, 'Amount can have at most 2 decimal places')

const depositSchema = z.object({
  amount: positiveAmount,
  description: z.string().trim().max(255).optional(),
})

const withdrawSchema = z.object({
  amount: positiveAmount,
  description: z.string().trim().max(255).optional(),
})

const transferSchema = z.object({
  recipient_wallet_id: z.number({ required_error: 'Recipient wallet ID is required' }).int().positive(),
  amount: positiveAmount,
  description: z.string().trim().max(255).optional(),
})

module.exports = { depositSchema, withdrawSchema, transferSchema }