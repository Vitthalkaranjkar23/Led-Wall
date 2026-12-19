const { z } = require('zod')

const createExpenseSchema = z.object({
  totalAmount: z.number().positive('Total amount must be positive'),
  personalShare: z.number().min(0, 'Personal share cannot be negative'),
  category: z.string().optional(),
  description: z.string().optional(),
  splits: z
    .array(
      z.object({
        userId: z.union([z.string(), z.number()]).optional(),
        userEmail: z.string().email().optional(),
        amount: z.number().positive('Split amount must be positive'),
      })
    )
    .min(1, 'At least one friend split is required'),
})

const settleReimbursementSchema = z.object({
  splitId: z.union([z.string(), z.number()]),
})

module.exports = { createExpenseSchema, settleReimbursementSchema }
