const { z } = require('zod')

const positiveAmount = z
  .coerce
  .number({ invalid_type_error: 'Amount must be a number' })
  .positive('Amount must be greater than 0')
  .refine((val) => Number.isFinite(val) && Math.abs(val * 100 - Math.round(val * 100)) < 1e-6, {
    message: 'Amount can have at most 2 decimal places',
  })

const depositSchema = z.object({
  amount: positiveAmount,
  description: z.string().trim().max(255).optional(),
})

const withdrawSchema = z.object({
  amount: positiveAmount,
  description: z.string().trim().max(255).optional(),
})

const transferSchema = z.object({
  recipient_wallet_id: z.coerce.number({ required_error: 'Recipient wallet ID is required' }).int().positive(),
  amount: positiveAmount,
  description: z.string().trim().max(255).optional(),
})

module.exports = { depositSchema, withdrawSchema, transferSchema }