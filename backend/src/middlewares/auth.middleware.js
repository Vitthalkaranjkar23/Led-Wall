const jwt = require('jsonwebtoken')
const ApiError = require('../utils/apiError')
const { jwt: jwtConfig } = require('../config/app.config')

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers['authorization']

  if (!authHeader) {
    return next(new ApiError(401, 'Authorization header missing'))
  }

  const parts = authHeader.split(' ')
  if (parts.length !== 2 || parts[0] !== 'Bearer' || !parts[1]) {
    return next(new ApiError(401, 'Invalid authorization header format'))
  }

  const token = parts[1]

  try {
    const decoded = jwt.verify(token, jwtConfig.secret)
    req.user = { id: decoded.id, email: decoded.email, role: decoded.role || 'USER' }
    return next()
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return next(new ApiError(401, 'Access token expired'))
    }
    return next(new ApiError(401, 'Invalid access token'))
  }
}

const requireRole = (requiredRole) => {
  return (req, res, next) => {
    if (!req.user || req.user.role !== requiredRole) {
      return next(new ApiError(403, `Forbidden: Requires ${requiredRole} role`))
    }
    return next()
  }
}

module.exports = authMiddleware
module.exports.requireRole = requireRole