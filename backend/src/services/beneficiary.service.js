const beneficiaryRepository = require('../repositories/beneficiary.repository')
const userRepository = require('../repositories/user.repository')
const ApiError = require('../utils/apiError')

const addBeneficiary = async (userId, { email, nickname, accountNumber }) => {
  const beneficiaryUser = await userRepository.findByEmail(email)
  if (!beneficiaryUser) {
    throw new ApiError(404, `User with email ${email} not found`)
  }

  if (Number(beneficiaryUser.id) === Number(userId)) {
    throw new ApiError(400, 'Cannot add yourself as a beneficiary')
  }

  const added = await beneficiaryRepository.addBeneficiary({
    userId,
    beneficiaryUserId: beneficiaryUser.id,
    nickname: nickname || beneficiaryUser.name,
    accountNumber: accountNumber || `WLT-${beneficiaryUser.id}`,
  })

  return added
}

const getBeneficiaries = async (userId) => {
  return await beneficiaryRepository.findByUserId(userId)
}

const removeBeneficiary = async (userId, beneficiaryId) => {
  await beneficiaryRepository.removeBeneficiary({ userId, beneficiaryId })
  return { success: true }
}

module.exports = { addBeneficiary, getBeneficiaries, removeBeneficiary }
