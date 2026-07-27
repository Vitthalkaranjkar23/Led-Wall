class AuditLogModel {
  constructor({ id, user_id, action, entity, entity_id, metadata, ip_address, user_agent, created_at }) {
    this.id = id
    this.user_id = user_id || null
    this.action = action
    this.entity = entity
    this.entity_id = entity_id || null
    this.metadata = metadata || null
    this.ip_address = ip_address || null
    this.user_agent = user_agent || null
    this.created_at = created_at
  }

  static fromRow(row) {
    if (!row) return null
    return new AuditLogModel(row)
  }
}

module.exports = AuditLogModel
