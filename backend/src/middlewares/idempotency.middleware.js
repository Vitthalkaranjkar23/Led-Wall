const { pool } = require('../config/db.config')
const logger = require('../utils/logger')
const { idempotency } = require('../config/app.config')

/**
 * Idempotency middleware — requires Idempotency-Key header
 * Stores response on first call; returns cached response on duplicate
 */
const idempotencyMiddleware = async (req, res, next) => {
  const idempotencyKey = req.headers['idempotency-key']

  if (!idempotencyKey) {
    return res.status(400).json({
      success: false,
      message: 'Idempotency-Key header is required for this endpoint',
    })
  }

  try {
    const { rows } = await pool.query(
      'SELECT response FROM idempotency_keys WHERE key = $1 AND user_id = $2 AND expires_at > NOW()',
      [idempotencyKey, req.user.id]
    )

    if (rows.length > 0) {
      if (rows[0].response) {
        logger.info('Idempotent response returned', { key: idempotencyKey, userId: req.user.id })
        return res.status(200).json(rows[0].response)
      }
      return res.status(409).json({
        success: false,
        message: 'A request with this Idempotency-Key is currently being processed. Please try again.',
      })
    }

    // Record the key (without response yet) to prevent parallel duplicate requests
    await pool.query(
      `INSERT INTO idempotency_keys (key, user_id, endpoint, expires_at)
       VALUES ($1, $2, $3, NOW() + INTERVAL '${idempotency.ttlHours} hours')
       ON CONFLICT (key) DO NOTHING`,
      [idempotencyKey, req.user.id, req.path]
    )

    // Intercept res.json to capture the response body
    const originalJson = res.json.bind(res)
    res.json = async (body) => {
      if (res.statusCode >= 200 && res.statusCode < 300) {
        await pool
          .query('UPDATE idempotency_keys SET response = $1 WHERE key = $2 AND user_id = $3', [
            JSON.stringify(body),
            idempotencyKey,
            req.user.id,
          ])
          .catch((err) => logger.error('Failed to store idempotency response', { error: err.message }))
      }
      return originalJson(body)
    }

    return next()
  } catch (err) {
    logger.error('Idempotency middleware error', { error: err.message })
    return next(err)
  }
}

module.exports = idempotencyMiddleware
