const bcrypt = require('bcrypt')
const userRepository = require('../repositories/user.repository')
const ApiError = require('../utils/apiError')
const { bcrypt: bcryptConfig } = require('../config/app.config')

const signup = async ({ name, email, password }) => {
  const normalizedEmail = email.trim().toLowerCase()

  const existingUser = await userRepository.findByEmail(normalizedEmail)
  if (existingUser) {
    throw new ApiError(409, 'Email already exists')
  }

  const hashedPassword = await bcrypt.hash(password, bcryptConfig.saltRounds)

  const newUser = await userRepository.createUser({
    name: name.trim(),
    email: normalizedEmail,
    hashedPassword
  })

  return newUser.toSafeObject()
}

module.exports = { signup }
