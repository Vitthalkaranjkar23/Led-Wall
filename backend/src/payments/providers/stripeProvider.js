const BasePaymentProvider = require('./basePaymentProvider')

/**
 * StripeProvider — Production Stripe integration stub.
 * Install: npm install stripe
 * Set env: PAYMENT_PROVIDER=stripe, STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET
 */
class StripeProvider extends BasePaymentProvider {
  constructor(config) {
    super()
    this.config = config
  }

  getName() {
    return 'stripe'
  }

  async createOrder({ _amount, _currency, _orderId }) {
    throw new Error('StripeProvider: set PAYMENT_PROVIDER=stripe and install stripe package')
  }

  async verifyPayment({ _orderId, _providerPaymentId }) {
    throw new Error('StripeProvider: not yet activated')
  }

  async handleWebhook({ _rawBody, _headers }) {
    throw new Error('StripeProvider: not yet activated')
  }
}

module.exports = StripeProvider
