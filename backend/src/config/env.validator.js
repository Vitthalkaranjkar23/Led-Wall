require('dotenv').config()

const REQUIRED_ENV = ['JWT_SECRET', 'JWT_REFRESH_SECRET']

const DB_ENV = ['DB_HOST', 'DB_PORT', 'DB_NAME', 'DB_USER', 'DB_PASSWORD']

const validateEnv = () => {
  const missing = REQUIRED_ENV.filter((key) => !process.env[key])

  if (!process.env.DATABASE_URL) {
    missing.push(...DB_ENV.filter((key) => !process.env[key]))
  }

  if (missing.length > 0) {
    // eslint-disable-next-line no-console
    console.error(`[ENV] Missing required environment variables: ${missing.join(', ')}`)
    process.exit(1)
  }
}

module.exports = { validateEnv }
