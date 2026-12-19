const analyticsService = require('../services/analytics.service')
const asyncHandler = require('../utils/asyncHandler')
const ApiResponse = require('../utils/apiResponse')

const getMonthlyAnalytics = asyncHandler(async (req, res) => {
  const { month, year } = req.query
  const data = await analyticsService.getMonthlyAnalytics(req.user.id, month, year)
  return res.json(ApiResponse.success(data, 'Monthly analytics fetched successfully'))
})

module.exports = { getMonthlyAnalytics }
