const BasePaymentProvider = require('./basePaymentProvider')

/**
 * RazorpayProvider — Production Razorpay integration stub.
 * Install: npm install razorpay
 * Set env: PAYMENT_PROVIDER=razorpay, RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, RAZORPAY_WEBHOOK_SECRET
 */
class RazorpayProvider extends BasePaymentProvider {
  constructor(config) {
    super()
    this.config = config
  }

  getName() {
    return 'razorpay'
  }

  async createOrder({ _amount, _currency, _orderId }) {
    throw new Error('RazorpayProvider: set PAYMENT_PROVIDER=razorpay and install razorpay package')
  }

  async verifyPayment({ _orderId, _providerPaymentId, _providerSignature }) {
    throw new Error('RazorpayProvider: not yet activated')
  }

  async handleWebhook({ _rawBody, _headers }) {
    throw new Error('RazorpayProvider: not yet activated')
  }
}

module.exports = RazorpayProvider
