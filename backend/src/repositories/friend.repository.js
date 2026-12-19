const { pool } = require('../config/db.config')

const addFriend = async ({ userId, friendUserId }, executor = pool) => {
  const query = `
    INSERT INTO friends (user_id, friend_user_id, status)
    VALUES ($1, $2, 'ACCEPTED')
    ON CONFLICT (user_id, friend_user_id) DO UPDATE SET status = 'ACCEPTED'
    RETURNING *
  `
  const { rows } = await executor.query(query, [userId, friendUserId])
  // Create reciprocal relation
  await executor.query(
    `INSERT INTO friends (user_id, friend_user_id, status)
     VALUES ($1, $2, 'ACCEPTED')
     ON CONFLICT (user_id, friend_user_id) DO UPDATE SET status = 'ACCEPTED'`,
    [friendUserId, userId]
  )
  return rows[0]
}

const findFriendsByUserId = async (userId, executor = pool) => {
  const query = `
    SELECT f.*, u.id as friend_id, u.name as friend_name, u.email as friend_email, w.id as wallet_id
    FROM friends f
    JOIN users u ON u.id = f.friend_user_id
    LEFT JOIN wallets w ON w.user_id = u.id
    WHERE f.user_id = $1 AND f.status = 'ACCEPTED'
    ORDER BY u.name ASC
  `
  const { rows } = await executor.query(query, [userId])
  return rows
}

const searchUsersToConnect = async (queryStr, currentUserId, executor = pool) => {
  const query = `
    SELECT id, name, email, phone, avatar_url
    FROM users
    WHERE (LOWER(name) LIKE LOWER($1) OR LOWER(email) LIKE LOWER($1) OR phone LIKE $1)
      AND id != $2 AND deleted_at IS NULL
    LIMIT 20
  `
  const { rows } = await executor.query(query, [`%${queryStr}%`, currentUserId])
  return rows
}

module.exports = { addFriend, findFriendsByUserId, searchUsersToConnect }
