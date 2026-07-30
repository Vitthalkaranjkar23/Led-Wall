const authService = require('../services/auth.service')
const asyncHandler = require('../utils/asyncHandler')
const { sendSuccess } = require('../utils/responseHelper')
const HTTP_STATUS = require('../utils/httpStatus')

const buildMeta = (req) => ({
  ipAddress: req.ip,
  userAgent: req.headers['user-agent'],
})

const signup = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body
  await authService.signup({ name, email, password, phone }, buildMeta(req))
  return sendSuccess(res, { statusCode: HTTP_STATUS.CREATED, message: 'Account created successfully' })
})

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body
  const { user, accessToken, refreshToken } = await authService.login({ email, password }, buildMeta(req))
  return sendSuccess(res, {
    message: 'Login successful',
    data: { user, access_token: accessToken, refresh_token: refreshToken },
  })
})

const refreshToken = asyncHandler(async (req, res) => {
  const { refresh_token } = req.body
  const tokens = await authService.refreshAccessToken(refresh_token)
  return sendSuccess(res, {
    message: 'Token refreshed',
    data: { access_token: tokens.accessToken, refresh_token: tokens.refreshToken },
  })
})

const logout = asyncHandler(async (req, res) => {
  const { refresh_token } = req.body
  await authService.logout({ userId: req.user.id, refreshToken: refresh_token })
  return sendSuccess(res, { message: 'Logged out successfully' })
})

const changePassword = asyncHandler(async (req, res) => {
  const { current_password, new_password } = req.body
  await authService.changePassword(
    { userId: req.user.id, currentPassword: current_password, newPassword: new_password },
    buildMeta(req)
  )
  return sendSuccess(res, { message: 'Password changed successfully' })
})

const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, avatar_url } = req.body
  const user = await authService.updateProfile({ userId: req.user.id, name, phone, avatar_url }, buildMeta(req))
  return sendSuccess(res, { message: 'Profile updated', data: { user } })
})

const getMe = asyncHandler(async (req, res) => {
  const user = await authService.getMe(req.user.id)
  return sendSuccess(res, { data: { user } })
})

module.exports = { signup, login, refreshToken, logout, changePassword, updateProfile, getMe }
