const jwt = require('jsonwebtoken')
const { jwt: jwtConfig } = require('../config/app.config')

const generateToken = (payload) => {
  return jwt.sign(payload, jwtConfig.secret, { expiresIn: jwtConfig.expiresIn })
}

const generateRefreshToken = (payload) => {
  return jwt.sign(payload, jwtConfig.refreshSecret, { expiresIn: jwtConfig.refreshExpiresIn })
}

const verifyToken = (token) => {
  return jwt.verify(token, jwtConfig.secret)
}

const verifyRefreshToken = (token) => {
  return jwt.verify(token, jwtConfig.refreshSecret)
}

module.exports = { generateToken, generateRefreshToken, verifyToken, verifyRefreshToken }