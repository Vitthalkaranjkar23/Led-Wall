const { pool } = require('../config/db.config')
const { getRedisClient } = require('../config/redis.config')

const getAdminStats = async () => {
  // 1. User stats
  const usersRes = await pool.query(`
    SELECT
      COUNT(*) as total_users,
      COUNT(CASE WHEN role = 'ADMIN' THEN 1 END) as admin_count,
      COUNT(CASE WHEN is_active = true THEN 1 END) as active_users
    FROM users
    WHERE deleted_at IS NULL
  `)

  // 2. Wallet stats
  const walletsRes = await pool.query(`
    SELECT
      COUNT(*) as total_wallets,
      SUM(balance) as total_platform_balance,
      COUNT(CASE WHEN status = 'FROZEN' THEN 1 END) as frozen_wallets
    FROM wallets
  `)

  // 3. Transaction stats
  const txRes = await pool.query(`
    SELECT
      COUNT(*) as total_transactions,
      SUM(amount) as total_volume,
      COUNT(CASE WHEN status = 'SUCCESS' THEN 1 END) as successful_count,
      COUNT(CASE WHEN status = 'FAILED' THEN 1 END) as failed_count
    FROM transactions
  `)

  // 4. Expenses stats
  const expRes = await pool.query(`
    SELECT
      COUNT(*) as total_expenses,
      SUM(total_amount) as total_split_volume
    FROM expenses
  `)

  return {
    users: {
      total: parseInt(usersRes.rows[0].total_users, 10),
      admins: parseInt(usersRes.rows[0].admin_count, 10),
      active: parseInt(usersRes.rows[0].active_users, 10),
    },
    wallets: {
      total: parseInt(walletsRes.rows[0].total_wallets, 10),
      total_balance: parseFloat(walletsRes.rows[0].total_platform_balance || 0),
      frozen: parseInt(walletsRes.rows[0].frozen_wallets, 10),
    },
    transactions: {
      total_count: parseInt(txRes.rows[0].total_transactions, 10),
      total_volume: parseFloat(txRes.rows[0].total_volume || 0),
      successful: parseInt(txRes.rows[0].successful_count, 10),
      failed: parseInt(txRes.rows[0].failed_count, 10),
    },
    expenses: {
      total: parseInt(expRes.rows[0].total_expenses, 10),
      split_volume: parseFloat(expRes.rows[0].total_split_volume || 0),
    },
  }
}

const getSystemHealth = async () => {
  let dbStatus = 'HEALTHY'
  const dbPoolTotal = pool.totalCount
  const dbPoolIdle = pool.idleCount
  const dbPoolWaiting = pool.waitingCount

  try {
    await pool.query('SELECT 1')
  } catch {
    dbStatus = 'UNHEALTHY'
  }

  let redisStatus = 'DISABLED'
  const redisClient = getRedisClient()
  if (redisClient && redisClient.status === 'ready') {
    try {
      const ping = await redisClient.ping()
      redisStatus = ping === 'PONG' ? 'HEALTHY' : 'DEGRADED'
    } catch {
      redisStatus = 'UNHEALTHY'
    }
  }

  return {
    status: dbStatus === 'HEALTHY' ? 'OK' : 'DEGRADED',
    timestamp: new Date().toISOString(),
    database: {
      status: dbStatus,
      pool_total: dbPoolTotal,
      pool_idle: dbPoolIdle,
      pool_waiting: dbPoolWaiting,
    },
    redis: {
      status: redisStatus,
    },
  }
}

const listUsers = async ({ page = 1, limit = 20, search = '' }) => {
  const offset = (page - 1) * limit
  const query = `
    SELECT u.id, u.name, u.email, u.phone, u.role, u.is_active, u.created_at, w.balance, w.status as wallet_status
    FROM users u
    LEFT JOIN wallets w ON w.user_id = u.id
    WHERE u.deleted_at IS NULL AND (LOWER(u.name) LIKE LOWER($1) OR LOWER(u.email) LIKE LOWER($1))
    ORDER BY u.created_at DESC
    LIMIT $2 OFFSET $3
  `
  const { rows } = await pool.query(query, [`%${search}%`, limit, offset])

  const countRes = await pool.query(
    `SELECT COUNT(*) FROM users WHERE deleted_at IS NULL AND (LOWER(name) LIKE LOWER($1) OR LOWER(email) LIKE LOWER($1))`,
    [`%${search}%`]
  )

  return {
    users: rows,
    total: parseInt(countRes.rows[0].count, 10),
    page: parseInt(page, 10),
    limit: parseInt(limit, 10),
  }
}

module.exports = { getAdminStats, getSystemHealth, listUsers }
