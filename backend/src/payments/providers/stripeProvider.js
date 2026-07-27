const BasePaymentProvider = require('./basePaymentProvider')

/**
 * StripeProvider — Production Stripe integration stub.
 * Install: npm install stripe
 * Set env: PAYMENT_PROVIDER=stripe, STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET
 */
class StripeProvider extends BasePaymentProvider {
  constructor(config) {
    super()
    // Uncomment when going live:
    // const Stripe = require('stripe')
    // this.client = new Stripe(config.secretKey)
    this.config = config
  }

  getName() {
    return 'stripe'
  }

  async createOrder({ amount, currency, orderId }) {
    // const paymentIntent = await this.client.paymentIntents.create({
    //   amount: Math.round(amount * 100),
    //   currency: currency.toLowerCase(),
    //   metadata: { orderId },
    // })
    // return { providerOrderId: paymentIntent.id, metadata: { clientSecret: paymentIntent.client_secret } }
    throw new Error('StripeProvider: set PAYMENT_PROVIDER=stripe and install stripe package')
  }

  async verifyPayment({ orderId, providerPaymentId }) {
    // const paymentIntent = await this.client.paymentIntents.retrieve(providerPaymentId)
    // const verified = paymentIntent.status === 'succeeded'
    // return { verified, metadata: { paymentIntent } }
    throw new Error('StripeProvider: not yet activated')
  }

  async handleWebhook({ rawBody, headers }) {
    // const sig = headers['stripe-signature']
    // const event = this.client.webhooks.constructEvent(rawBody, sig, this.config.webhookSecret)
    // return { event: event.type, orderId: event.data.object.metadata?.orderId, metadata: event }
    throw new Error('StripeProvider: not yet activated')
  }
}

module.exports = StripeProvider
