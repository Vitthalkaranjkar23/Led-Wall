class PaymentOrderModel {
  constructor({ id, user_id, wallet_id, provider, order_id, amount, currency, status, metadata, created_at, updated_at }) {
    this.id = id
    this.user_id = user_id
    this.wallet_id = wallet_id
    this.provider = provider
    this.order_id = order_id
    this.amount = amount
    this.currency = currency
    this.status = status
    this.metadata = metadata || null
    this.created_at = created_at
    this.updated_at = updated_at
  }

  static fromRow(row) {
    if (!row) return null
    return new PaymentOrderModel(row)
  }

  toSafeObject() {
    return {
      order_id: this.order_id,
      amount: Number(this.amount),
      currency: this.currency,
      provider: this.provider,
      status: this.status,
      created_at: this.created_at,
    }
  }
}

module.exports = PaymentOrderModel
