const { createConsumer } = require('../config/kafka.config')
const { kafka: kafkaConfig } = require('../config/app.config')
const TOPICS = require('./topics')
const logger = require('../utils/logger')
const userRepository = require('../repositories/user.repository')
const emailService = require('../services/email.service')

let consumer = null

const processEventMessage = async (topic, data) => {
  switch (topic) {
    case TOPICS.DEPOSIT_COMPLETED:
    case TOPICS.WITHDRAW_COMPLETED:
    case TOPICS.TRANSFER_COMPLETED: {
      const user = await userRepository.findById(data.userId || data.senderUserId)
      if (user && user.email) {
        await emailService.sendTransactionReceipt(user.email, {
          type: topic,
          amount: data.amount,
          referenceId: data.referenceId,
        })
      }
      break
    }
    case TOPICS.EXPENSE_SPLIT_CREATED: {
      logger.info('Async Kafka event: Expense split created', data)
      break
    }
    case TOPICS.REIMBURSEMENT_SETTLED: {
      const payer = await userRepository.findById(data.payerId)
      if (payer && payer.email) {
        await emailService.sendEmail({
          to: payer.email,
          subject: 'Reimbursement Received',
          html: `<p>You received a reimbursement payment of ₹${Number(data.amount).toFixed(2)}!</p>`,
        })
      }
      break
    }
    default:
      break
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
      topics: Object.values(TOPICS),
      fromBeginning: false,
    })

    await consumer.run({
      eachMessage: async ({ topic, message }) => {
        try {
          const data = JSON.parse(message.value.toString())
          await processEventMessage(topic, data)
          logger.info('Processed Kafka event', { topic })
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
