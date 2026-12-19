const adminService = require('../services/admin.service')
const asyncHandler = require('../utils/asyncHandler')
const ApiResponse = require('../utils/apiResponse')

const getStats = asyncHandler(async (req, res) => {
  const stats = await adminService.getAdminStats()
  return res.json(ApiResponse.success(stats, 'Admin platform stats retrieved successfully'))
})

const getHealth = asyncHandler(async (req, res) => {
  const health = await adminService.getSystemHealth()
  return res.json(ApiResponse.success(health, 'System health metrics retrieved successfully'))
})

const getUsers = asyncHandler(async (req, res) => {
  const { page, limit, search } = req.query
  const data = await adminService.listUsers({ page, limit, search })
  return res.json(ApiResponse.success(data, 'User list retrieved successfully'))
})

module.exports = { getStats, getHealth, getUsers }
