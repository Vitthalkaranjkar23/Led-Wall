const { Kafka, logLevel } = require('kafkajs')
const { kafka: kafkaConfig } = require('./app.config')
const logger = require('../utils/logger')

let kafkaInstance = null

const getKafka = () => {
  if (!kafkaInstance) {
    kafkaInstance = new Kafka({
      clientId: kafkaConfig.clientId,
      brokers: kafkaConfig.brokers,
      logLevel: logLevel.WARN,
      retry: {
        initialRetryTime: 300,
        retries: 5,
      },
    })
  }
  return kafkaInstance
}

const createProducer = () => {
  const kafka = getKafka()
  const producer = kafka.producer({
    allowAutoTopicCreation: true,
  })

  producer.on('producer.connect', () => logger.info('Kafka producer connected'))
  producer.on('producer.disconnect', () => logger.warn('Kafka producer disconnected'))

  return producer
}

const createConsumer = (groupId) => {
  const kafka = getKafka()
  const consumer = kafka.consumer({
    groupId: groupId || kafkaConfig.groupId,
    allowAutoTopicCreation: true,
  })

  consumer.on('consumer.connect', () => logger.info('Kafka consumer connected'))
  consumer.on('consumer.disconnect', () => logger.warn('Kafka consumer disconnected'))

  return consumer
}

module.exports = { getKafka, createProducer, createConsumer }
