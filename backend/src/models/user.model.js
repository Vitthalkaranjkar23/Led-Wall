// Represents the shape of a User record and maps raw DB rows to a safe object

class UserModel {
  constructor({ id, name, email, password, created_at }) {
    this.id = id
    this.name = name
    this.email = email
    this.password = password
    this.created_at = created_at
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
      created_at: this.created_at
    }
  }
}

module.exports = UserModel
