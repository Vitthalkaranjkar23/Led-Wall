const walletRepository = require('../repositories/wallet.repository')
const transactionRepository = require('../repositories/transaction.repository')
const ledgerRepository = require('../repositories/ledger.repository')
const notificationRepository = require('../repositories/notification.repository')
const auditLogRepository = require('../repositories/auditLog.repository')
const userRepository = require('../repositories/user.repository')
const ApiError = require('../utils/apiError')
const withTransaction = require('../utils/withTransaction')
const cache = require('../utils/cache.service')
const { publishEvent } = require('../kafka/producer')
const TOPICS = require('../kafka/topics')

const getWalletByUserId = async (userId) => {
  const cached = await cache.getCachedWallet(userId)
  if (cached) return cached

  let wallet = await walletRepository.findByUserId(userId)
  if (!wallet) {
    wallet = await walletRepository.createWallet({ userId })
  }

  const safe = wallet.toSafeObject()
  await cache.setCachedWallet(userId, safe)
  return safe
}

const deposit = async (userId, { amount, description }, meta = {}) => {
  const result = await withTransaction(async (client) => {
    let wallet = await walletRepository.findByUserIdForUpdate(userId, client)
    if (!wallet) {
      await walletRepository.createWallet({ userId }, client)
      wallet = await walletRepository.findByUserIdForUpdate(userId, client)
    }

    if (wallet.status !== 'ACTIVE') throw new ApiError(400, 'Wallet is not active')

    const newBalance = Number(wallet.balance) + Number(amount)

    const transaction = await transactionRepository.createTransaction(
      {
        walletId: wallet.id,
        type: 'DEPOSIT',
        status: 'SUCCESS',
        amount,
        balanceAfter: newBalance,
        description: description || 'Deposit demo funds',
      },
      client
    )

    // Double-entry ledger record (CREDIT)
    await ledgerRepository.createLedgerEntry(
      {
        transactionId: transaction.id,
        walletId: wallet.id,
        entryType: 'CREDIT',
        amount,
        balanceAfter: newBalance,
      },
      client
    )

    const updatedWallet = await walletRepository.updateBalance({ walletId: wallet.id, newBalance }, client)

    await notificationRepository.createNotification(
      {
        userId,
        type: 'DEPOSIT',
        title: 'Deposit Successful',
        message: `₹${Number(amount).toFixed(2)} deposited to your wallet`,
        metadata: { amount, referenceId: transaction.reference_id },
      },
      client
    )

    await auditLogRepository.createLog(
      { userId, action: 'DEPOSIT', entity: 'wallets', entityId: wallet.id, metadata: { amount }, ...meta },
      client
    )

    return { wallet: updatedWallet, transaction }
  })

  await cache.invalidateWalletCache(userId)

  publishEvent(TOPICS.DEPOSIT_COMPLETED, {
    userId,
    amount,
    referenceId: result.transaction.reference_id,
    walletId: result.wallet.id,
  }).catch(() => {})

  return {
    balance: result.wallet.toSafeObject().balance,
    transaction: result.transaction.toSafeObject(),
  }
}

const withdraw = async (userId, { amount, description }, meta = {}) => {
  const result = await withTransaction(async (client) => {
    let wallet = await walletRepository.findByUserIdForUpdate(userId, client)
    if (!wallet) {
      await walletRepository.createWallet({ userId }, client)
      wallet = await walletRepository.findByUserIdForUpdate(userId, client)
    }

    if (wallet.status !== 'ACTIVE') throw new ApiError(400, 'Wallet is not active')
    if (Number(wallet.balance) < Number(amount)) throw new ApiError(400, 'Insufficient balance')

    const newBalance = Number(wallet.balance) - Number(amount)

    const transaction = await transactionRepository.createTransaction(
      {
        walletId: wallet.id,
        type: 'WITHDRAWAL',
        status: 'SUCCESS',
        amount,
        balanceAfter: newBalance,
        description: description || 'Withdrawal',
      },
      client
    )

    // Double-entry ledger record (DEBIT)
    await ledgerRepository.createLedgerEntry(
      {
        transactionId: transaction.id,
        walletId: wallet.id,
        entryType: 'DEBIT',
        amount,
        balanceAfter: newBalance,
      },
      client
    )

    const updatedWallet = await walletRepository.updateBalance({ walletId: wallet.id, newBalance }, client)

    await notificationRepository.createNotification(
      {
        userId,
        type: 'WITHDRAWAL',
        title: 'Withdrawal Successful',
        message: `₹${Number(amount).toFixed(2)} withdrawn from your wallet`,
        metadata: { amount, referenceId: transaction.reference_id },
      },
      client
    )

    await auditLogRepository.createLog(
      { userId, action: 'WITHDRAWAL', entity: 'wallets', entityId: wallet.id, metadata: { amount }, ...meta },
      client
    )

    return { wallet: updatedWallet, transaction }
  })

  await cache.invalidateWalletCache(userId)

  publishEvent(TOPICS.WITHDRAW_COMPLETED, {
    userId,
    amount,
    referenceId: result.transaction.reference_id,
    walletId: result.wallet.id,
  }).catch(() => {})

  return {
    balance: result.wallet.toSafeObject().balance,
    transaction: result.transaction.toSafeObject(),
  }
}

const transfer = async (senderUserId, { recipientWalletId, amount, description }, meta = {}) => {
  const result = await withTransaction(async (client) => {
    // 1. Fetch user & limits
    const senderUser = await userRepository.findById(senderUserId, client)
    if (senderUser && senderUser.daily_limit) {
      if (Number(amount) > Number(senderUser.daily_limit)) {
        throw new ApiError(400, `Transaction amount exceeds daily limit of ₹${senderUser.daily_limit}`)
      }
    }

    let senderWallet = await walletRepository.findByUserId(senderUserId, client)
    if (!senderWallet) {
      senderWallet = await walletRepository.createWallet({ userId: senderUserId }, client)
    }

    const recipientWalletObj = await walletRepository.findById(recipientWalletId, client)
    if (!recipientWalletObj) throw new ApiError(404, 'Recipient wallet not found')

    if (senderWallet.id === recipientWalletObj.id) {
      throw new ApiError(400, 'Cannot transfer to your own wallet')
    }

    // Lock both wallets in deterministic order (smaller wallet ID first) to prevent PostgreSQL deadlocks
    const firstId = senderWallet.id < recipientWalletObj.id ? senderWallet.id : recipientWalletObj.id
    const secondId = senderWallet.id < recipientWalletObj.id ? recipientWalletObj.id : senderWallet.id

    const firstWallet = await walletRepository.findByIdForUpdate(firstId, client)
    const secondWallet = await walletRepository.findByIdForUpdate(secondId, client)

    const lockedSender = firstWallet.id === senderWallet.id ? firstWallet : secondWallet
    const lockedRecipient = firstWallet.id === recipientWalletObj.id ? firstWallet : secondWallet

    if (lockedSender.status !== 'ACTIVE') throw new ApiError(400, 'Sender wallet is not active')
    if (lockedRecipient.status !== 'ACTIVE') throw new ApiError(400, 'Recipient wallet is not active')
    if (Number(lockedSender.balance) < Number(amount)) throw new ApiError(400, 'Insufficient balance')

    const senderNewBalance = Number(lockedSender.balance) - Number(amount)
    const recipientNewBalance = Number(lockedRecipient.balance) + Number(amount)

    // Debit sender transaction
    const debitTx = await transactionRepository.createTransaction(
      {
        walletId: lockedSender.id,
        type: 'TRANSFER_DEBIT',
        status: 'SUCCESS',
        amount,
        balanceAfter: senderNewBalance,
        description: description || 'Transfer sent',
        relatedWalletId: lockedRecipient.id,
      },
      client
    )

    // Debit Ledger Entry
    await ledgerRepository.createLedgerEntry(
      {
        transactionId: debitTx.id,
        walletId: lockedSender.id,
        entryType: 'DEBIT',
        amount,
        balanceAfter: senderNewBalance,
      },
      client
    )

    // Credit receiver transaction
    const creditTx = await transactionRepository.createTransaction(
      {
        walletId: lockedRecipient.id,
        type: 'TRANSFER_CREDIT',
        status: 'SUCCESS',
        amount,
        balanceAfter: recipientNewBalance,
        description: description || 'Transfer received',
        relatedWalletId: lockedSender.id,
      },
      client
    )

    // Credit Ledger Entry
    await ledgerRepository.createLedgerEntry(
      {
        transactionId: creditTx.id,
        walletId: lockedRecipient.id,
        entryType: 'CREDIT',
        amount,
        balanceAfter: recipientNewBalance,
      },
      client
    )

    const updatedSender = await walletRepository.updateBalance(
      { walletId: lockedSender.id, newBalance: senderNewBalance },
      client
    )
    await walletRepository.updateBalance({ walletId: lockedRecipient.id, newBalance: recipientNewBalance }, client)

    // Notify both parties
    await notificationRepository.createNotification(
      {
        userId: senderUserId,
        type: 'TRANSFER_DEBIT',
        title: 'Transfer Sent',
        message: `₹${Number(amount).toFixed(2)} transferred successfully`,
        metadata: { amount, referenceId: debitTx.reference_id },
      },
      client
    )

    await notificationRepository.createNotification(
      {
        userId: lockedRecipient.user_id,
        type: 'TRANSFER_CREDIT',
        title: 'Money Received',
        message: `₹${Number(amount).toFixed(2)} received in your wallet`,
        metadata: { amount, referenceId: creditTx.reference_id },
      },
      client
    )

    await auditLogRepository.createLog(
      {
        userId: senderUserId,
        action: 'TRANSFER',
        entity: 'wallets',
        entityId: lockedSender.id,
        metadata: { amount, recipientWalletId },
        ...meta,
      },
      client
    )

    return { senderWallet: updatedSender, debitTx, creditTx, recipientUserId: lockedRecipient.user_id }
  })

  await cache.invalidateWalletCache(senderUserId)
  await cache.invalidateWalletCache(result.recipientUserId)

  publishEvent(TOPICS.TRANSFER_COMPLETED, {
    senderUserId,
    recipientUserId: result.recipientUserId,
    amount,
    referenceId: result.debitTx.reference_id,
    senderWalletId: result.senderWallet.id,
    recipientWalletId,
  }).catch(() => {})

  return {
    balance: result.senderWallet.toSafeObject().balance,
    transaction: result.debitTx.toSafeObject(),
  }
}

const freezeWallet = async (userId, meta = {}) => {
  const wallet = await walletRepository.findByUserId(userId)
  if (!wallet) throw new ApiError(404, 'Wallet not found')
  if (wallet.status === 'FROZEN') throw new ApiError(400, 'Wallet is already frozen')

  const updated = await walletRepository.updateStatus({
    walletId: wallet.id,
    status: 'FROZEN',
    frozenAt: new Date(),
  })

  await cache.invalidateWalletCache(userId)

  auditLogRepository
    .createLog({ userId, action: 'WALLET_FROZEN', entity: 'wallets', entityId: wallet.id, ...meta })
    .catch(() => {})

  return updated.toSafeObject()
}

const unfreezeWallet = async (userId, meta = {}) => {
  const wallet = await walletRepository.findByUserId(userId)
  if (!wallet) throw new ApiError(404, 'Wallet not found')
  if (wallet.status !== 'FROZEN') throw new ApiError(400, 'Wallet is not frozen')

  const updated = await walletRepository.updateStatus({
    walletId: wallet.id,
    status: 'ACTIVE',
    frozenAt: null,
  })

  await cache.invalidateWalletCache(userId)

  auditLogRepository
    .createLog({ userId, action: 'WALLET_UNFROZEN', entity: 'wallets', entityId: wallet.id, ...meta })
    .catch(() => {})

  return updated.toSafeObject()
}

const getWalletStatus = async (userId) => {
  const wallet = await walletRepository.findByUserId(userId)
  if (!wallet) throw new ApiError(404, 'Wallet not found')
  return { status: wallet.status, frozen_at: wallet.frozen_at }
}

module.exports = {
  getWalletByUserId,
  deposit,
  withdraw,
  transfer,
  freezeWallet,
  unfreezeWallet,
  getWalletStatus,
}