const HTTP_STATUS = require('./httpStatus')

/**
 * Send a successful JSON response
 */
const sendSuccess = (res, { statusCode = HTTP_STATUS.OK, message = 'Success', data = null, meta = null } = {}) => {
  const body = { success: true, message }
  if (data !== null) body.data = data
  if (meta !== null) body.meta = meta
  return res.status(statusCode).json(body)
}

/**
 * Send an error JSON response
 */
const sendError = (res, { statusCode = HTTP_STATUS.INTERNAL_ERROR, message = 'Internal server error', errors = null } = {}) => {
  const body = { success: false, message }
  if (errors !== null) body.errors = errors
  return res.status(statusCode).json(body)
}

module.exports = { sendSuccess, sendError }
