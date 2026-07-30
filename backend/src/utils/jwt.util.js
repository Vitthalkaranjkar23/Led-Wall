const jwt = require('jsonwebtoken')
const { jwt: jwtConfig } = require('../config/app.config')

const { randomUUID } = require('crypto')

const generateToken = (payload) => {
  return jwt.sign({ ...payload, jti: randomUUID() }, jwtConfig.secret, { expiresIn: jwtConfig.expiresIn })
}

const generateRefreshToken = (payload) => {
  return jwt.sign({ ...payload, jti: randomUUID() }, jwtConfig.refreshSecret, { expiresIn: jwtConfig.refreshExpiresIn })
}

const verifyToken = (token) => {
  return jwt.verify(token, jwtConfig.secret)
}

const verifyRefreshToken = (token) => {
  return jwt.verify(token, jwtConfig.refreshSecret)
}

module.exports = { generateToken, generateRefreshToken, verifyToken, verifyRefreshToken }