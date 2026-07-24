const bcrypt = require('bcrypt')
const userRepository = require('../repositories/user.repository')
const ApiError = require('../utils/apiError')
const { generateToken } = require('../utils/jwt.util')
const { bcrypt: bcryptConfig } = require('../config/app.config')
const walletRepository = require('../repositories/wallet.repository')
const withTransaction = require('../utils/withTransactions')


const signup = async ({ name, email, password }) => {
  const normalizedEmail = email.trim().toLowerCase()

  const existingUser = await userRepository.findByEmail(normalizedEmail)
  if (existingUser) {
    throw new ApiError(409, 'Email already exists')
  }

  const hashedPassword = await bcrypt.hash(password, bcryptConfig.saltRounds)

  // const newUser = await userRepository.createUser({
  //   name: name.trim(),
  //   email: normalizedEmail,
  //   hashedPassword
  // })

  const newUser = await withTransaction(async (client) => {
    const user = await userRepository.createUser(
      {name:name.trim(), email:normalizedEmail,hashedPassword},
      client
    )
    await walletRepository.createWallet({userId : user.id}, client)
    return user
  })


  return newUser.toSafeObject()
}


const login = async ({email, password}) => {
    const normalizedEmail = email.trim().toLowerCase()

    const user = await userRepository.findByEmail(normalizedEmail)
    if(!user){
      throw new ApiError(401, 'Invalid email or pass')
    }


    const isPasswordValid = await bcrypt.compare(password, user.password)
    if(!isPasswordValid){
      throw new ApiError(401, 'invalid email or pass')
    }

    const token = generateToken({id : user.id, email : user.email})

    return {
      user : user.toSafeObject(), 
      token
    }
}
module.exports = { signup, login }
