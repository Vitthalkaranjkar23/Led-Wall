class UserModel {
  constructor({ id, name, email, password, phone, avatar_url, role, daily_limit, monthly_limit, is_active, deleted_at, created_at, updated_at }) {
    this.id = id
    this.name = name
    this.email = email
    this.password = password
    this.phone = phone || null
    this.avatar_url = avatar_url || null
    this.role = role || 'USER'
    this.daily_limit = daily_limit || 100000.00
    this.monthly_limit = monthly_limit || 1000000.00
    this.is_active = is_active
    this.deleted_at = deleted_at || null
    this.created_at = created_at
    this.updated_at = updated_at
  }

  static fromRow(row) {
    if (!row) return null
    return new UserModel(row)
  }

  toSafeObject() {
    return {
      id: this.id,
      name: this.name,
      email: this.email,
      phone: this.phone,
      avatar_url: this.avatar_url,
      role: this.role,
      daily_limit: this.daily_limit,
      monthly_limit: this.monthly_limit,
      is_active: this.is_active,
      created_at: this.created_at,
      updated_at: this.updated_at,
    }
  }
}

module.exports = UserModel
