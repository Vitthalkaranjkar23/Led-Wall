const paymentOrderRepository = require('../repositories/paymentOrder.repository')
const walletRepository = require('../repositories/wallet.repository')
const transactionRepository = require('../repositories/transaction.repository')
const notificationRepository = require('../repositories/notification.repository')
const auditLogRepository = require('../repositories/auditLog.repository')
const { getPaymentProvider } = require('../payments/paymentProviderFactory')
const ApiError = require('../utils/apiError')
const withTransaction = require('../utils/withTransaction')
const cache = require('../utils/cache.service')
const { publishEvent } = require('../kafka/producer')
const TOPICS = require('../kafka/topics')

const createOrder = async (userId, { amount, currency, description }, meta = {}) => {
  const wallet = await walletRepository.findByUserId(userId)
  if (!wallet) throw new ApiError(404, 'Wallet not found')

  const provider = getPaymentProvider()

  // Create DB record first to get the system-generated UUID order_id
  const order = await paymentOrderRepository.createOrder({
    userId,
    walletId: wallet.id,
    provider: provider.getName(),
    amount,
    currency: currency || 'INR',
    metadata: { description },
  })

  // Call provider to create on their end
  const providerResult = await provider.createOrder({
    amount,
    currency: order.currency,
    orderId: order.order_id,
    metadata: { description },
  })

  // Update with provider's order reference
  await paymentOrderRepository.updateStatus({
    orderId: order.order_id,
    status: 'PENDING',
    metadata: providerResult.metadata,
  })

  auditLogRepository
    .createLog({ userId, action: 'PAYMENT_ORDER_CREATED', entity: 'payment_orders', entityId: order.id, metadata: { amount }, ...meta })
    .catch(() => {})

  return {
    order_id: order.order_id,
    amount: Number(order.amount),
    currency: order.currency,
    provider: provider.getName(),
    provider_order_id: providerResult.providerOrderId,
    status: 'PENDING',
  }
}

const verifyPayment = async (userId, { orderId, providerPaymentId, providerSignature }, meta = {}) => {
  const order = await paymentOrderRepository.findByOrderId(orderId)
  if (!order) throw new ApiError(404, 'Payment order not found')
  if (String(order.user_id) !== String(userId)) throw new ApiError(403, 'Access denied')
  if (order.status === 'COMPLETED') throw new ApiError(400, 'Payment already processed')
  if (order.status === 'FAILED') throw new ApiError(400, 'Payment order failed')

  const provider = getPaymentProvider()
  const { verified, metadata: verifyMeta } = await provider.verifyPayment({
    orderId,
    providerPaymentId,
    providerSignature,
  })

  if (!verified) {
    await paymentOrderRepository.updateStatus({ orderId, status: 'FAILED', metadata: verifyMeta })
    throw new ApiError(400, 'Payment verification failed')
  }

  // Credit wallet
  const result = await withTransaction(async (client) => {
    const wallet = await walletRepository.findByUserIdForUpdate(userId, client)
    if (!wallet) throw new ApiError(404, 'Wallet not found')
    if (wallet.status !== 'ACTIVE') throw new ApiError(400, 'Wallet is not active')

    const newBalance = Number(wallet.balance) + Number(order.amount)

    const transaction = await transactionRepository.createTransaction(
      {
        walletId: wallet.id,
        type: 'DEPOSIT',
        amount: Number(order.amount),
        balanceAfter: newBalance,
        description: `Payment via ${provider.getName()}`,
        metadata: { orderId, providerPaymentId },
      },
      client
    )

    const updatedWallet = await walletRepository.updateBalance({ walletId: wallet.id, newBalance }, client)

    await paymentOrderRepository.updateStatus({ orderId, status: 'COMPLETED', metadata: verifyMeta })

    await notificationRepository.createNotification(
      {
        userId,
        type: 'PAYMENT',
        title: 'Payment Successful',
        message: `₹${Number(order.amount).toFixed(2)} added to your wallet via ${provider.getName()}`,
        metadata: { amount: order.amount, orderId },
      },
      client
    )

    await auditLogRepository.createLog(
      { userId, action: 'PAYMENT_VERIFIED', entity: 'payment_orders', metadata: { orderId, amount: order.amount }, ...meta },
      client
    )

    return { wallet: updatedWallet, transaction }
  })

  await cache.invalidateWalletCache(userId)

  publishEvent(TOPICS.PAYMENT_COMPLETED, {
    userId,
    amount: Number(order.amount),
    orderId,
    walletId: result.wallet.id,
  }).catch(() => {})

  return {
    message: 'Payment verified and wallet credited',
    balance: result.wallet.toSafeObject().balance,
    transaction: result.transaction.toSafeObject(),
  }
}

const handleWebhook = async ({ rawBody, headers }) => {
  const provider = getPaymentProvider()
  const { event, orderId, metadata } = await provider.handleWebhook({ rawBody, headers })

  if (event === 'payment.success' && orderId) {
    const order = await paymentOrderRepository.findByOrderId(orderId)
    if (order && order.status === 'PENDING') {
      await paymentOrderRepository.updateStatus({ orderId, status: 'COMPLETED', metadata })
    }
  }

  return { received: true, event }
}

module.exports = { createOrder, verifyPayment, handleWebhook }
