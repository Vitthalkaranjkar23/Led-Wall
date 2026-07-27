const { z } = require('zod')

const VALID_TYPES = ['DEPOSIT', 'WITHDRAWAL', 'TRANSFER_DEBIT', 'TRANSFER_CREDIT']
const VALID_SORT_BY = ['created_at', 'amount', 'type']
const VALID_SORT_ORDER = ['asc', 'desc']

const transactionHistorySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  type: z.enum(VALID_TYPES).optional(),
  sort_by: z.enum(VALID_SORT_BY).default('created_at'),
  sort_order: z.enum(VALID_SORT_ORDER).default('desc'),
  start_date: z.coerce.date().optional(),
  end_date: z.coerce.date().optional(),
  min_amount: z.coerce.number().positive().optional(),
  max_amount: z.coerce.number().positive().optional(),
})

module.exports = { transactionHistorySchema }
