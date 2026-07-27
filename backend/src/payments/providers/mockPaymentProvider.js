const BasePaymentProvider = require('./basePaymentProvider')
const logger = require('../../utils/logger')

/**
 * MockPaymentProvider — Simulates payment success for development/testing.
 * Replace with RazorpayProvider or StripeProvider by updating PAYMENT_PROVIDER env var.
 */
class MockPaymentProvider extends BasePaymentProvider {
  getName() {
    return 'mock'
  }

  async createOrder({ amount, currency, orderId }) {
    logger.info('[MockPayment] Creating order', { orderId, amount, currency })

    // Simulate slight async latency
    await new Promise((resolve) => setTimeout(resolve, 20))

    return {
      providerOrderId: `mock_order_${orderId}`,
      metadata: {
        provider: 'mock',
        simulatedAt: new Date().toISOString(),
        amount,
        currency,
      },
    }
  }

  async verifyPayment({ orderId, providerPaymentId }) {
    logger.info('[MockPayment] Verifying payment', { orderId, providerPaymentId })

    await new Promise((resolve) => setTimeout(resolve, 20))

    // Mock always succeeds — real providers would validate signature here
    return {
      verified: true,
      metadata: {
        provider: 'mock',
        providerPaymentId,
        verifiedAt: new Date().toISOString(),
      },
    }
  }

  async handleWebhook({ rawBody }) {
    const payload = typeof rawBody === 'string' ? JSON.parse(rawBody) : rawBody
    logger.info('[MockPayment] Webhook received', { event: payload.event })

    return {
      event: payload.event || 'payment.success',
      orderId: payload.order_id,
      metadata: payload,
    }
  }
}

module.exports = MockPaymentProvider
