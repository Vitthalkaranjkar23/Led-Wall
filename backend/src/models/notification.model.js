class NotificationModel {
  constructor({ id, user_id, type, title, message, is_read, metadata, created_at }) {
    this.id = id
    this.user_id = user_id
    this.type = type
    this.title = title
    this.message = message
    this.is_read = is_read
    this.metadata = metadata || null
    this.created_at = created_at
  }

  static fromRow(row) {
    if (!row) return null
    return new NotificationModel(row)
  }

  toSafeObject() {
    return {
      id: this.id,
      type: this.type,
      title: this.title,
      message: this.message,
      is_read: this.is_read,
      created_at: this.created_at,
    }
  }
}

module.exports = NotificationModel
