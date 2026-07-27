const BasePaymentProvider = require('./basePaymentProvider')

/**
 * RazorpayProvider — Production Razorpay integration stub.
 * Install: npm install razorpay
 * Set env: PAYMENT_PROVIDER=razorpay, RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, RAZORPAY_WEBHOOK_SECRET
 */
class RazorpayProvider extends BasePaymentProvider {
  constructor(config) {
    super()
    // Uncomment when going live:
    // const Razorpay = require('razorpay')
    // this.client = new Razorpay({ key_id: config.keyId, key_secret: config.keySecret })
    this.config = config
  }

  getName() {
    return 'razorpay'
  }

  async createOrder({ amount, currency, orderId }) {
    // const order = await this.client.orders.create({
    //   amount: Math.round(amount * 100), // paise
    //   currency,
    //   receipt: orderId,
    // })
    // return { providerOrderId: order.id, metadata: order }
    throw new Error('RazorpayProvider: set PAYMENT_PROVIDER=razorpay and install razorpay package')
  }

  async verifyPayment({ orderId, providerPaymentId, providerSignature }) {
    // const crypto = require('crypto')
    // const body = `${orderId}|${providerPaymentId}`
    // const expected = crypto.createHmac('sha256', this.config.keySecret).update(body).digest('hex')
    // const verified = expected === providerSignature
    // return { verified, metadata: { providerPaymentId, providerSignature } }
    throw new Error('RazorpayProvider: not yet activated')
  }

  async handleWebhook({ rawBody, headers }) {
    // const crypto = require('crypto')
    // const sig = headers['x-razorpay-signature']
    // const expected = crypto.createHmac('sha256', this.config.webhookSecret).update(rawBody).digest('hex')
    // if (sig !== expected) throw new Error('Invalid Razorpay webhook signature')
    // const payload = JSON.parse(rawBody)
    // return { event: payload.event, orderId: payload.payload.payment.entity.order_id, metadata: payload }
    throw new Error('RazorpayProvider: not yet activated')
  }
}

module.exports = RazorpayProvider
