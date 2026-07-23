const authService = require('../services/auth.service')
const { validateSignup } = require('../validators/auth.validator')
const asyncHandler = require('../utils/asyncHandler')
const ApiError = require('../utils/apiError')

const signup = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body

  const { isValid, errors } = validateSignup({ name, email, password })
  if (!isValid) {
    throw new ApiError(400, errors.join(', '))
  }

  await authService.signup({ name, email, password })

  return res.status(201).json({
    success: true,
    message: 'User registered successfully'
  })
})

module.exports = { signup }
