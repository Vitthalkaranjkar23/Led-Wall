const notificationService = require('../services/notification.service')
const asyncHandler = require('../utils/asyncHandler')
const { sendSuccess } = require('../utils/responseHelper')

const getNotifications = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page || '1', 10)
  const limit = Math.min(parseInt(req.query.limit || '20', 10), 100)

  const result = await notificationService.getNotifications(req.user.id, { page, limit })
  return sendSuccess(res, { data: result.data, meta: result.meta })
})

const markAsRead = asyncHandler(async (req, res) => {
  const notification = await notificationService.markAsRead(req.user.id, req.params.id)
  return sendSuccess(res, { message: 'Notification marked as read', data: { notification } })
})

const markAllAsRead = asyncHandler(async (req, res) => {
  await notificationService.markAllAsRead(req.user.id)
  return sendSuccess(res, { message: 'All notifications marked as read' })
})

module.exports = { getNotifications, markAsRead, markAllAsRead }
