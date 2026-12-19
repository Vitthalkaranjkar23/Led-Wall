const { pool } = require('../config/db.config')

const addBeneficiary = async ({ userId, beneficiaryUserId, nickname, accountNumber }, executor = pool) => {
  const query = `
    INSERT INTO beneficiaries (user_id, beneficiary_user_id, nickname, account_number)
    VALUES ($1, $2, $3, $4)
    ON CONFLICT (user_id, beneficiary_user_id) DO UPDATE
    SET nickname = EXCLUDED.nickname, account_number = EXCLUDED.account_number
    RETURNING *
  `
  const { rows } = await executor.query(query, [userId, beneficiaryUserId, nickname || null, accountNumber || null])
  return rows[0]
}

const findByUserId = async (userId, executor = pool) => {
  const query = `
    SELECT b.*, u.name as beneficiary_name, u.email as beneficiary_email, w.id as wallet_id
    FROM beneficiaries b
    JOIN users u ON u.id = b.beneficiary_user_id
    LEFT JOIN wallets w ON w.user_id = u.id
    WHERE b.user_id = $1
    ORDER BY b.created_at DESC
  `
  const { rows } = await executor.query(query, [userId])
  return rows
}

const removeBeneficiary = async ({ userId, beneficiaryId }, executor = pool) => {
  const query = `DELETE FROM beneficiaries WHERE id = $1 AND user_id = $2`
  await executor.query(query, [beneficiaryId, userId])
}

module.exports = { addBeneficiary, findByUserId, removeBeneficiary }
