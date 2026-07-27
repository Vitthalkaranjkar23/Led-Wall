class TransactionModel {
  constructor({ id, wallet_id, type, amount, balance_after, created_at }) {
    this.id = id
    this.wallet_id = wallet_id
    this.type = type
    this.amount = amount
    this.balance_after = balance_after
    this.created_at = created_at
  }

  static fromRow(row) {
    if (!row) return null
    return new TransactionModel(row)
  }
}

module.exports = TransactionModel