const { createProducer } = require('../config/kafka.config')
const { kafka: kafkaConfig } = require('../config/app.config')
const logger = require('../utils/logger')

let producer = null
let isConnected = false

const getProducer = async () => {
  if (!kafkaConfig.enabled) return null

  if (!producer) {
    producer = createProducer()
    try {
      await producer.connect()
      isConnected = true
    } catch (err) {
      logger.warn('Kafka producer connect failed — events disabled', { error: err.message })
      isConnected = false
    }
  }
  return producer
}

const publishEvent = async (topic, payload) => {
  if (!kafkaConfig.enabled) return

  try {
    const prod = await getProducer()
    if (!prod || !isConnected) return

    await prod.send({
      topic,
      messages: [
        {
          key: String(payload.userId || ''),
          value: JSON.stringify({ ...payload, publishedAt: new Date().toISOString() }),
        },
      ],
    })

    logger.info('Kafka event published', { topic, userId: payload.userId })
  } catch (err) {
    logger.error('Kafka publish failed', { topic, error: err.message })
  }
}

const disconnectProducer = async () => {
  if (producer && isConnected) {
    await producer.disconnect()
    isConnected = false
  }
}

module.exports = { publishEvent, disconnectProducer }
