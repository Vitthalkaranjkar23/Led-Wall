const notificationRepository = require('../repositories/notification.repository')
const ApiError = require('../utils/apiError')

const createNotification = async ({ userId, type, title, message, metadata }) => {
  return notificationRepository.createNotification({ userId, type, title, message, metadata })
}

const getNotifications = async (userId, { page = 1, limit = 20 } = {}) => {
  const { rows, total } = await notificationRepository.findByUserId({ userId, page, limit })
  const totalPages = Math.ceil(total / limit)

  return {
    data: rows.map((n) => n.toSafeObject()),
    meta: { page, limit, total, totalPages },
  }
}

const markAsRead = async (userId, notificationId) => {
  const updated = await notificationRepository.markAsRead({ id: notificationId, userId })
  if (!updated) throw new ApiError(404, 'Notification not found')
  return updated.toSafeObject()
}

const markAllAsRead = async (userId) => {
  await notificationRepository.markAllAsRead(userId)
}

module.exports = { createNotification, getNotifications, markAsRead, markAllAsRead }
