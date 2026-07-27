const { payment: paymentConfig } = require('../config/app.config')
const MockPaymentProvider = require('./providers/mockPaymentProvider')
const RazorpayProvider = require('./providers/razorpayProvider')
const StripeProvider = require('./providers/stripeProvider')

let instance = null

/**
 * PaymentProviderFactory — returns the correct provider based on PAYMENT_PROVIDER env var.
 * Change provider without touching any other code — just update the env variable.
 */
const getPaymentProvider = () => {
  if (instance) return instance

  const { provider, razorpay, stripe } = paymentConfig

  switch (provider) {
    case 'razorpay':
      instance = new RazorpayProvider(razorpay)
      break

    case 'stripe':
      instance = new StripeProvider(stripe)
      break

    case 'mock':
    default:
      instance = new MockPaymentProvider()
      break
  }

  return instance
}

module.exports = { getPaymentProvider }
