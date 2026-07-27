class TransactionModel {
  constructor({ id, wallet_id, type, amount, balance_after, reference_id, description, related_wallet_id, metadata, created_at }) {
    this.id = id
    this.wallet_id = wallet_id
    this.type = type
    this.amount = amount
    this.balance_after = balance_after
    this.reference_id = reference_id
    this.description = description || null
    this.related_wallet_id = related_wallet_id || null
    this.metadata = metadata || null
    this.created_at = created_at
  }

  static fromRow(row) {
    if (!row) return null
    return new TransactionModel(row)
  }

  toSafeObject() {
    return {
      id: this.id,
      wallet_id: this.wallet_id,
      type: this.type,
      amount: Number(this.amount),
      balance_after: Number(this.balance_after),
      reference_id: this.reference_id,
      description: this.description,
      related_wallet_id: this.related_wallet_id,
      created_at: this.created_at,
    }
  }
}

module.exports = TransactionModel