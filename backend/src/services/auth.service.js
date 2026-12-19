const bcrypt = require('bcrypt')
const userRepository = require('../repositories/user.repository')
const refreshTokenRepository = require('../repositories/refreshToken.repository')
const auditLogRepository = require('../repositories/auditLog.repository')
const walletRepository = require('../repositories/wallet.repository')
const ApiError = require('../utils/apiError')
const { generateToken, generateRefreshToken, verifyRefreshToken } = require('../utils/jwt.util')
const { bcrypt: bcryptConfig } = require('../config/app.config')
const withTransaction = require('../utils/withTransaction')
const cache = require('../utils/cache.service')

const signup = async ({ name, email, password, phone }, meta = {}) => {
  const normalizedEmail = email.trim().toLowerCase()

  const existingUser = await userRepository.findByEmail(normalizedEmail)
  if (existingUser) throw new ApiError(409, 'Email already in use')

  const hashedPassword = await bcrypt.hash(password, bcryptConfig.saltRounds)

  const newUser = await withTransaction(async (client) => {
    const user = await userRepository.createUser(
      { name: name.trim(), email: normalizedEmail, hashedPassword, phone },
      client
    )
    await walletRepository.createWallet({ userId: user.id }, client)
    await auditLogRepository.createLog(
      { userId: user.id, action: 'USER_REGISTERED', entity: 'users', entityId: user.id, ...meta },
      client
    )
    return user
  })

  return newUser.toSafeObject()
}

const login = async ({ email, password }, meta = {}) => {
  const normalizedEmail = email.trim().toLowerCase()

  const user = await userRepository.findByEmail(normalizedEmail)
  if (!user) throw new ApiError(401, 'Invalid email or password')

  const isPasswordValid = await bcrypt.compare(password, user.password)
  if (!isPasswordValid) throw new ApiError(401, 'Invalid email or password')

  const accessToken = generateToken({ id: user.id, email: user.email, role: user.role })
  const refreshToken = generateRefreshToken({ id: user.id, email: user.email, role: user.role })

  const refreshExpiresMs = 7 * 24 * 60 * 60 * 1000
  await refreshTokenRepository.createRefreshToken({
    userId: user.id,
    token: refreshToken,
    expiresAt: new Date(Date.now() + refreshExpiresMs),
  })

  auditLogRepository
    .createLog({ userId: user.id, action: 'USER_LOGIN', entity: 'users', entityId: user.id, ...meta })
    .catch(() => {})

  return { user: user.toSafeObject(), accessToken, refreshToken }
}

const refreshAccessToken = async (refreshToken) => {
  let decoded
  try {
    decoded = verifyRefreshToken(refreshToken)
  } catch {
    throw new ApiError(401, 'Invalid or expired refresh token')
  }

  const storedToken = await refreshTokenRepository.findByToken(refreshToken)
  if (!storedToken || !storedToken.isValid()) {
    throw new ApiError(401, 'Refresh token revoked or expired')
  }

  // Token rotation — revoke old, issue new
  await refreshTokenRepository.revokeToken(refreshToken)

  const newAccessToken = generateToken({ id: decoded.id, email: decoded.email, role: decoded.role })
  const newRefreshToken = generateRefreshToken({ id: decoded.id, email: decoded.email, role: decoded.role })

  const refreshExpiresMs = 7 * 24 * 60 * 60 * 1000
  await refreshTokenRepository.createRefreshToken({
    userId: decoded.id,
    token: newRefreshToken,
    expiresAt: new Date(Date.now() + refreshExpiresMs),
  })

  return { accessToken: newAccessToken, refreshToken: newRefreshToken }
}

const logout = async ({ userId, refreshToken }) => {
  if (refreshToken) {
    await refreshTokenRepository.revokeToken(refreshToken)
  } else {
    await refreshTokenRepository.revokeAllUserTokens(userId)
  }

  await cache.invalidateUserCache(userId)
  await cache.invalidateWalletCache(userId)
}

const changePassword = async ({ userId, currentPassword, newPassword }, meta = {}) => {
  const user = await userRepository.findById(userId)
  if (!user) throw new ApiError(404, 'User not found')

  const isValid = await bcrypt.compare(currentPassword, user.password)
  if (!isValid) throw new ApiError(401, 'Current password is incorrect')

  const hashedNew = await bcrypt.hash(newPassword, bcryptConfig.saltRounds)
  await userRepository.updatePassword({ id: userId, hashedPassword: hashedNew })

  // Revoke all refresh tokens on password change
  await refreshTokenRepository.revokeAllUserTokens(userId)
  await cache.invalidateUserCache(userId)

  auditLogRepository
    .createLog({ userId, action: 'PASSWORD_CHANGED', entity: 'users', entityId: userId, ...meta })
    .catch(() => {})
}

const updateProfile = async ({ userId, name, phone, avatar_url }, meta = {}) => {
  const updated = await userRepository.updateProfile({ id: userId, name, phone, avatar_url })
  if (!updated) throw new ApiError(404, 'User not found')

  await cache.invalidateUserCache(userId)

  auditLogRepository
    .createLog({ userId, action: 'PROFILE_UPDATED', entity: 'users', entityId: userId, ...meta })
    .catch(() => {})

  return updated.toSafeObject()
}

const getMe = async (userId) => {
  const cached = await cache.getCachedUser(userId)
  if (cached) return cached

  const user = await userRepository.findById(userId)
  if (!user) throw new ApiError(404, 'User not found')

  const safe = user.toSafeObject()
  await cache.setCachedUser(userId, safe)
  return safe
}

module.exports = { signup, login, refreshAccessToken, logout, changePassword, updateProfile, getMe }
