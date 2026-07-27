const { createConsumer } = require('../config/kafka.config')
const { kafka: kafkaConfig } = require('../config/app.config')
const TOPICS = require('./topics')
const logger = require('../utils/logger')

let consumer = null

const buildNotificationPayload = (topic, data) => {
  switch (topic) {
    case TOPICS.DEPOSIT_COMPLETED:
      return {
        userId: data.userId,
        type: 'DEPOSIT',
        title: 'Deposit Successful',
        message: `₹${Number(data.amount).toFixed(2)} has been deposited to your wallet`,
        metadata: { amount: data.amount, referenceId: data.referenceId },
      }

    case TOPICS.WITHDRAW_COMPLETED:
      return {
        userId: data.userId,
        type: 'WITHDRAWAL',
        title: 'Withdrawal Successful',
        message: `₹${Number(data.amount).toFixed(2)} has been withdrawn from your wallet`,
        metadata: { amount: data.amount, referenceId: data.referenceId },
      }

    case TOPICS.TRANSFER_COMPLETED:
      return {
        userId: data.senderUserId,
        type: 'TRANSFER_DEBIT',
        title: 'Transfer Sent',
        message: `₹${Number(data.amount).toFixed(2)} transferred successfully`,
        metadata: { amount: data.amount, referenceId: data.referenceId },
      }

    default:
      return null
  }
}

const startConsumer = async () => {
  if (!kafkaConfig.enabled) {
    logger.info('Kafka consumer disabled — KAFKA_ENABLED is not true')
    return
  }

  try {
    consumer = createConsumer()
    await consumer.connect()

    await consumer.subscribe({
      topics: [TOPICS.DEPOSIT_COMPLETED, TOPICS.WITHDRAW_COMPLETED, TOPICS.TRANSFER_COMPLETED],
      fromBeginning: false,
    })

    await consumer.run({
      eachMessage: async ({ topic, message }) => {
        try {
          const data = JSON.parse(message.value.toString())
          const payload = buildNotificationPayload(topic, data)

          if (!payload) return

          // Lazy-load to avoid circular deps
          const notificationService = require('../services/notification.service')
          await notificationService.createNotification(payload)

          logger.info('Notification created from Kafka event', { topic, userId: payload.userId })
        } catch (err) {
          logger.error('Kafka message processing error', { topic, error: err.message })
        }
      },
    })

    logger.info('Kafka consumer started')
  } catch (err) {
    logger.warn('Kafka consumer failed to start — notifications via Kafka disabled', { error: err.message })
  }
}

const stopConsumer = async () => {
  if (consumer) await consumer.disconnect()
}

module.exports = { startConsumer, stopConsumer }
