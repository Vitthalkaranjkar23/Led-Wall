const { pool } = require('../config/db.config')
const AuditLogModel = require('../models/auditLog.model')

const createLog = async ({ userId, action, entity, entityId, metadata, ipAddress, userAgent }, executor = pool) => {
  const query = `
    INSERT INTO audit_logs (user_id, action, entity, entity_id, metadata, ip_address, user_agent)
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    RETURNING *
  `
  const { rows } = await executor.query(query, [
    userId || null,
    action,
    entity,
    entityId || null,
    metadata ? JSON.stringify(metadata) : null,
    ipAddress || null,
    userAgent || null,
  ])
  return AuditLogModel.fromRow(rows[0])
}

const findByUserId = async ({ userId, page = 1, limit = 20 }, executor = pool) => {
  const offset = (page - 1) * limit
  const { rows } = await executor.query(
    'SELECT * FROM audit_logs WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3',
    [userId, limit, offset]
  )
  return rows.map(AuditLogModel.fromRow)
}

module.exports = { createLog, findByUserId }
