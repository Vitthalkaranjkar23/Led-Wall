class RefreshTokenModel {
  constructor({ id, user_id, token, expires_at, is_revoked, created_at }) {
    this.id = id
    this.user_id = user_id
    this.token = token
    this.expires_at = expires_at
    this.is_revoked = is_revoked
    this.created_at = created_at
  }

  static fromRow(row) {
    if (!row) return null
    return new RefreshTokenModel(row)
  }

  isExpired() {
    return new Date() > new Date(this.expires_at)
  }

  isValid() {
    return !this.is_revoked && !this.isExpired()
  }
}

module.exports = RefreshTokenModel
