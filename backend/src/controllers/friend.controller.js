const friendService = require('../services/friend.service')
const asyncHandler = require('../utils/asyncHandler')
const ApiResponse = require('../utils/apiResponse')

const addFriend = asyncHandler(async (req, res) => {
  const result = await friendService.addFriend(req.user.id, req.body)
  return res.status(201).json(ApiResponse.success(result, 'Friend connected successfully'))
})

const getFriends = asyncHandler(async (req, res) => {
  const friends = await friendService.getFriends(req.user.id)
  return res.json(ApiResponse.success(friends, 'Friends list retrieved successfully'))
})

const searchUsers = asyncHandler(async (req, res) => {
  const users = await friendService.searchUsers(req.user.id, req.query.q)
  return res.json(ApiResponse.success(users, 'User search results'))
})

module.exports = { addFriend, getFriends, searchUsers }
