const beneficiaryService = require('../services/beneficiary.service')
const asyncHandler = require('../utils/asyncHandler')
const ApiResponse = require('../utils/apiResponse')

const addBeneficiary = asyncHandler(async (req, res) => {
  const result = await beneficiaryService.addBeneficiary(req.user.id, req.body)
  return res.status(201).json(ApiResponse.success(result, 'Beneficiary added successfully'))
})

const getBeneficiaries = asyncHandler(async (req, res) => {
  const list = await beneficiaryService.getBeneficiaries(req.user.id)
  return res.json(ApiResponse.success(list, 'Beneficiaries retrieved successfully'))
})

const removeBeneficiary = asyncHandler(async (req, res) => {
  await beneficiaryService.removeBeneficiary(req.user.id, req.params.id)
  return res.json(ApiResponse.success(null, 'Beneficiary removed successfully'))
})

module.exports = { addBeneficiary, getBeneficiaries, removeBeneficiary }
