const ApiError = require('../utils/apiError')

const errorHandler = (err, req, res, next) => {
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message
    })
  }

  console.error('Unexpected error:', err)

  return res.status(500).json({
    success: false,
    message: 'Internal server error'
  })
}

module.exports = errorHandler
