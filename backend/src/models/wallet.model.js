class WalletModel {
  constructor({ id, user_id, balance, currency, status, frozen_at, deleted_at, created_at, updated_at }) {
    this.id = id
    this.user_id = user_id
    this.balance = balance
    this.currency = currency
    this.status = status
    this.frozen_at = frozen_at || null
    this.deleted_at = deleted_at || null
    this.created_at = created_at
    this.updated_at = updated_at
  }

  static fromRow(row) {
    if (!row) return null
    return new WalletModel(row)
  }

  toSafeObject() {
    return {
      id: this.id,
      user_id: this.user_id,
      balance: Number(this.balance),
      currency: this.currency,
      status: this.status,
      frozen_at: this.frozen_at,
      created_at: this.created_at,
      updated_at: this.updated_at,
    }
  }
}

module.exports = WalletModel