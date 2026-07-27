const { pool } = require('../config/db.config')
const NotificationModel = require('../models/notification.model')

const createNotification = async ({ userId, type, title, message, metadata }, executor = pool) => {
  const query = `
    INSERT INTO notifications (user_id, type, title, message, metadata)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING *
  `
  const { rows } = await executor.query(query, [
    userId,
    type,
    title,
    message,
    metadata ? JSON.stringify(metadata) : null,
  ])
  return NotificationModel.fromRow(rows[0])
}

const findByUserId = async ({ userId, page, limit }, executor = pool) => {
  const offset = (page - 1) * limit

  const countResult = await executor.query(
    'SELECT COUNT(*) FROM notifications WHERE user_id = $1',
    [userId]
  )
  const total = parseInt(countResult.rows[0].count, 10)

  const { rows } = await executor.query(
    `SELECT * FROM notifications WHERE user_id = $1
     ORDER BY created_at DESC LIMIT $2 OFFSET $3`,
    [userId, limit, offset]
  )

  return { rows: rows.map(NotificationModel.fromRow), total }
}

const markAsRead = async ({ id, userId }, executor = pool) => {
  const query = `
    UPDATE notifications SET is_read = TRUE
    WHERE id = $1 AND user_id = $2
    RETURNING *
  `
  const { rows } = await executor.query(query, [id, userId])
  return NotificationModel.fromRow(rows[0])
}

const markAllAsRead = async (userId, executor = pool) => {
  const query = `
    UPDATE notifications SET is_read = TRUE
    WHERE user_id = $1 AND is_read = FALSE
  `
  await executor.query(query, [userId])
}

module.exports = { createNotification, findByUserId, markAsRead, markAllAsRead }
