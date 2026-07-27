const paymentService = require('../services/payment.service')
const asyncHandler = require('../utils/asyncHandler')
const { sendSuccess } = require('../utils/responseHelper')
const HTTP_STATUS = require('../utils/httpStatus')

const buildMeta = (req) => ({
  ipAddress: req.ip,
  userAgent: req.headers['user-agent'],
})

const createOrder = asyncHandler(async (req, res) => {
  const { amount, currency, description } = req.body
  const order = await paymentService.createOrder(req.user.id, { amount, currency, description }, buildMeta(req))
  return sendSuccess(res, { statusCode: HTTP_STATUS.CREATED, message: 'Payment order created', data: { order } })
})

const verify = asyncHandler(async (req, res) => {
  const { order_id, provider_payment_id, provider_signature } = req.body
  const result = await paymentService.verifyPayment(
    req.user.id,
    { orderId: order_id, providerPaymentId: provider_payment_id, providerSignature: provider_signature },
    buildMeta(req)
  )
  return sendSuccess(res, { message: result.message, data: result })
})

const webhook = asyncHandler(async (req, res) => {
  const result = await paymentService.handleWebhook({
    rawBody: req.body,
    headers: req.headers,
  })
  return sendSuccess(res, { message: 'Webhook received', data: result })
})

module.exports = { createOrder, verify, webhook }
