const authService = require('../services/auth.service')
const { validateSignup, validateLogin } = require('../validators/auth.validator')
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

const login = asyncHandler (async(req,res) => {
  const {email, password} = req.body
  const {isValid, errors} = validateLogin({email,password})
  if(!isValid){
    throw new ApiError(400, errors.join(', '))
  }

  const {user, token} = await authService.login({email, password})

  return res.status(200).json({
    success : true, 
    message : 'Login Successful',
    data : {user,token}
  })
})


const getMe = asyncHandler(async(req,res) => {
  return res.status(200).json({
    success : true, 
    data : {
      id : req.user.id,
      email : req.user.email
    }
  })
})
module.exports = { signup, login, getMe}
