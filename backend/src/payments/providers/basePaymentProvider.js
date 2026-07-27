/**
 * BasePaymentProvider — Abstract contract all payment providers must implement.
 * Extend this class to add a real provider (Razorpay, Stripe, etc.)
 */
class BasePaymentProvider {
  /**
   * Create a payment order
   * @param {{ amount: number, currency: string, orderId: string, metadata?: object }} options
   * @returns {Promise<{ providerOrderId: string, metadata: object }>}
   */
  // eslint-disable-next-line no-unused-vars
  async createOrder({ amount, currency, orderId, metadata }) {
    throw new Error(`${this.constructor.name} must implement createOrder()`)
  }

  /**
   * Verify a payment after user completes checkout
   * @param {{ orderId: string, providerPaymentId: string, providerSignature?: string }} options
   * @returns {Promise<{ verified: boolean, metadata: object }>}
   */
  // eslint-disable-next-line no-unused-vars
  async verifyPayment({ orderId, providerPaymentId, providerSignature }) {
    throw new Error(`${this.constructor.name} must implement verifyPayment()`)
  }

  /**
   * Handle incoming webhook from the payment provider
   * @param {{ rawBody: string, headers: object }} options
   * @returns {Promise<{ event: string, orderId: string, metadata: object }>}
   */
  // eslint-disable-next-line no-unused-vars
  async handleWebhook({ rawBody, headers }) {
    throw new Error(`${this.constructor.name} must implement handleWebhook()`)
  }

  /**
   * Provider name identifier
   * @returns {string}
   */
  getName() {
    throw new Error(`${this.constructor.name} must implement getName()`)
  }
}

module.exports = BasePaymentProvider
