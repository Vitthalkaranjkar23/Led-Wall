require('dotenv').config()

module.exports = {
  port: process.env.PORT || 5000,
  env: process.env.NODE_ENV || 'development',

  bcrypt: {
    saltRounds: 10,
  },

  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || '15m',
    refreshSecret: process.env.JWT_REFRESH_SECRET,
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  },

  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379', 10),
    password: process.env.REDIS_PASSWORD || undefined,
    ttl: {
      user: 300,
      wallet: 60,
    },
  },

  kafka: {
    brokers: (process.env.KAFKA_BROKERS || 'localhost:9092').split(','),
    clientId: process.env.KAFKA_CLIENT_ID || 'wallet-system',
    groupId: process.env.KAFKA_GROUP_ID || 'wallet-notification-group',
    enabled: process.env.KAFKA_ENABLED === 'true',
  },

  payment: {
    provider: process.env.PAYMENT_PROVIDER || 'mock',
    razorpay: {
      keyId: process.env.RAZORPAY_KEY_ID || '',
      keySecret: process.env.RAZORPAY_KEY_SECRET || '',
      webhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET || '',
    },
    stripe: {
      secretKey: process.env.STRIPE_SECRET_KEY || '',
      webhookSecret: process.env.STRIPE_WEBHOOK_SECRET || '',
    },
  },

  cors: {
    origin: process.env.CORS_ORIGIN || '*',
  },

  rateLimit: {
    windowMs: 15 * 60 * 1000,
    max: 100,
    authMax: 10,
  },

  idempotency: {
    ttlHours: 24,
  },
}