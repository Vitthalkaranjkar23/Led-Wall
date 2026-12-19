const friendRepository = require('../repositories/friend.repository')
const userRepository = require('../repositories/user.repository')
const ApiError = require('../utils/apiError')

const addFriend = async (userId, { friendEmail }) => {
  const friendUser = await userRepository.findByEmail(friendEmail)
  if (!friendUser) {
    throw new ApiError(404, `User with email ${friendEmail} not found`)
  }

  if (Number(friendUser.id) === Number(userId)) {
    throw new ApiError(400, 'Cannot add yourself as a friend')
  }

  const added = await friendRepository.addFriend({ userId, friendUserId: friendUser.id })
  return { ...added, friend_name: friendUser.name, friend_email: friendUser.email }
}

const getFriends = async (userId) => {
  return await friendRepository.findFriendsByUserId(userId)
}

const searchUsers = async (userId, query) => {
  if (!query || query.trim().length < 2) return []
  return await friendRepository.searchUsersToConnect(query.trim(), userId)
}

module.exports = { addFriend, getFriends, searchUsers }
