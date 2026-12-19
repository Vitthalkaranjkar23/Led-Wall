const expenseRepository = require('../repositories/expense.repository')
const walletRepository = require('../repositories/wallet.repository')
const transactionRepository = require('../repositories/transaction.repository')
const ledgerRepository = require('../repositories/ledger.repository')
const notificationRepository = require('../repositories/notification.repository')
const userRepository = require('../repositories/user.repository')
const ApiError = require('../utils/apiError')
const withTransaction = require('../utils/withTransaction')
const cache = require('../utils/cache.service')
const { publishEvent } = require('../kafka/producer')
const TOPICS = require('../kafka/topics')

const createExpense = async (payerId, { totalAmount, personalShare, category, description, splits }) => {
  if (Number(totalAmount) <= 0) throw new ApiError(400, 'Total amount must be greater than 0')
  if (Number(personalShare) < 0) throw new ApiError(400, 'Personal share cannot be negative')
  if (Number(personalShare) > Number(totalAmount)) throw new ApiError(400, 'Personal share cannot exceed total amount')

  const totalSplitsAmount = (splits || []).reduce((acc, s) => acc + Number(s.amount), 0)
  if (Math.abs(Number(personalShare) + totalSplitsAmount - Number(totalAmount)) > 0.01) {
    throw new ApiError(400, `Personal share (${personalShare}) + friend splits (${totalSplitsAmount}) must equal total amount (${totalAmount})`)
  }

  const result = await withTransaction(async (client) => {
    // 1. Create expense
    const expense = await expenseRepository.createExpense(
      {
        payerId,
        totalAmount,
        personalShare,
        category: category || 'Other',
        description,
      },
      client
    )

    // 2. Create splits
    const createdSplits = []
    for (const splitItem of splits || []) {
      // splitItem can have userId or userEmail
      let targetUserId = splitItem.userId
      if (!targetUserId && splitItem.userEmail) {
        const friendUser = await userRepository.findByEmail(splitItem.userEmail, client)
        if (friendUser) targetUserId = friendUser.id
      }

      if (!targetUserId) {
        throw new ApiError(400, `Friend user not found for ${splitItem.userEmail || splitItem.userId}`)
      }
      if (Number(targetUserId) === Number(payerId)) {
        throw new ApiError(400, 'Cannot add yourself to friend splits list')
      }

      const split = await expenseRepository.createExpenseSplit(
        {
          expenseId: expense.id,
          userId: targetUserId,
          amountOwed: splitItem.amount,
        },
        client
      )

      createdSplits.push(split)

      // Notify friend
      await notificationRepository.createNotification(
        {
          userId: targetUserId,
          type: 'EXPENSE_SPLIT',
          title: 'New Expense Split Request',
          message: `You were added to an expense split for "${description || 'Bill'}": ₹${Number(splitItem.amount).toFixed(2)}`,
          metadata: { expenseId: expense.id, amount: splitItem.amount, payerId },
        },
        client
      )
    }

    return { expense, splits: createdSplits }
  })

  publishEvent(TOPICS.EXPENSE_SPLIT_CREATED, {
    expenseId: result.expense.id,
    payerId,
    totalAmount,
    splitsCount: result.splits.length,
  }).catch(() => {})

  return result
}

const getExpenses = async (userId) => {
  const expenses = await expenseRepository.findExpensesByUser(userId)
  // Enrich expenses with splits
  const enriched = await Promise.all(
    expenses.map(async (e) => {
      const splits = await expenseRepository.findSplitsByExpenseId(e.id)
      return { ...e, splits }
    })
  )
  return enriched
}

const getPendingReimbursements = async (userId) => {
  const owedToMe = await expenseRepository.findPendingReimbursementsOwedToUser(userId)
  const iOwe = await expenseRepository.findPendingReimbursementsOwedByUser(userId)
  return { owedToMe, iOwe }
}

const settleReimbursement = async (debtorUserId, { splitId }) => {
  const result = await withTransaction(async (client) => {
    // 1. Lock split record
    const split = await expenseRepository.findSplitByIdForUpdate(splitId, client)
    if (!split) throw new ApiError(404, 'Expense split record not found')

    if (Number(split.user_id) !== Number(debtorUserId)) {
      throw new ApiError(403, 'You are not authorized to settle this expense split')
    }

    if (split.status === 'SETTLED') {
      throw new ApiError(400, 'This expense split has already been settled')
    }

    const amountToSettle = Number(split.amount_owed) - Number(split.amount_paid)
    if (amountToSettle <= 0) {
      throw new ApiError(400, 'No pending balance remaining for this split')
    }

    const payerId = split.payer_id

    // 2. Lock debtor and payer wallets in deterministic order
    let debtorWallet = await walletRepository.findByUserId(debtorUserId, client)
    if (!debtorWallet) debtorWallet = await walletRepository.createWallet({ userId: debtorUserId }, client)

    let payerWallet = await walletRepository.findByUserId(payerId, client)
    if (!payerWallet) payerWallet = await walletRepository.createWallet({ userId: payerId }, client)

    const firstId = debtorWallet.id < payerWallet.id ? debtorWallet.id : payerWallet.id
    const secondId = debtorWallet.id < payerWallet.id ? payerWallet.id : debtorWallet.id

    const firstWallet = await walletRepository.findByIdForUpdate(firstId, client)
    const secondWallet = await walletRepository.findByIdForUpdate(secondId, client)

    const lockedDebtor = firstWallet.id === debtorWallet.id ? firstWallet : secondWallet
    const lockedPayer = firstWallet.id === payerWallet.id ? firstWallet : secondWallet

    if (lockedDebtor.status !== 'ACTIVE') throw new ApiError(400, 'Your wallet is frozen or inactive')
    if (lockedPayer.status !== 'ACTIVE') throw new ApiError(400, 'Recipient wallet is inactive')
    if (Number(lockedDebtor.balance) < amountToSettle) {
      throw new ApiError(400, `Insufficient wallet balance to settle ₹${amountToSettle.toFixed(2)}`)
    }

    const debtorNewBalance = Number(lockedDebtor.balance) - amountToSettle
    const payerNewBalance = Number(lockedPayer.balance) + amountToSettle

    // 3. Debit debtor transaction + ledger
    const debitTx = await transactionRepository.createTransaction(
      {
        walletId: lockedDebtor.id,
        type: 'REIMBURSEMENT_PAYMENT',
        status: 'SUCCESS',
        amount: amountToSettle,
        balanceAfter: debtorNewBalance,
        description: `Reimbursement for ${split.description || 'Split bill'}`,
        relatedWalletId: lockedPayer.id,
      },
      client
    )

    await ledgerRepository.createLedgerEntry(
      {
        transactionId: debitTx.id,
        walletId: lockedDebtor.id,
        entryType: 'DEBIT',
        amount: amountToSettle,
        balanceAfter: debtorNewBalance,
      },
      client
    )

    // 4. Credit payer transaction + ledger
    const creditTx = await transactionRepository.createTransaction(
      {
        walletId: lockedPayer.id,
        type: 'REIMBURSEMENT_RECEIVED',
        status: 'SUCCESS',
        amount: amountToSettle,
        balanceAfter: payerNewBalance,
        description: `Reimbursement received for ${split.description || 'Split bill'}`,
        relatedWalletId: lockedDebtor.id,
      },
      client
    )

    await ledgerRepository.createLedgerEntry(
      {
        transactionId: creditTx.id,
        walletId: lockedPayer.id,
        entryType: 'CREDIT',
        amount: amountToSettle,
        balanceAfter: payerNewBalance,
      },
      client
    )

    // Update balances
    await walletRepository.updateBalance({ walletId: lockedDebtor.id, newBalance: debtorNewBalance }, client)
    await walletRepository.updateBalance({ walletId: lockedPayer.id, newBalance: payerNewBalance }, client)

    // 5. Update expense split status
    const updatedSplit = await expenseRepository.updateSplitPayment(
      {
        splitId: split.id,
        amountPaid: Number(split.amount_owed),
        status: 'SETTLED',
      },
      client
    )

    // 6. Record reimbursement row
    const reimbursement = await expenseRepository.createReimbursement(
      {
        expenseId: split.expense_id,
        expenseSplitId: split.id,
        fromUserId: debtorUserId,
        toUserId: payerId,
        amount: amountToSettle,
        transactionId: debitTx.id,
      },
      client
    )

    // Notifications
    await notificationRepository.createNotification(
      {
        userId: debtorUserId,
        type: 'REIMBURSEMENT_SETTLED',
        title: 'Reimbursement Settled',
        message: `₹${amountToSettle.toFixed(2)} reimbursement paid successfully`,
        metadata: { splitId: split.id, expenseId: split.expense_id },
      },
      client
    )

    await notificationRepository.createNotification(
      {
        userId: payerId,
        type: 'REIMBURSEMENT_RECEIVED',
        title: 'Reimbursement Received',
        message: `Received ₹${amountToSettle.toFixed(2)} reimbursement for "${split.description || 'Bill'}"`,
        metadata: { splitId: split.id, expenseId: split.expense_id },
      },
      client
    )

    return { updatedSplit, reimbursement, debitTx, payerId }
  })

  await cache.invalidateWalletCache(debtorUserId)
  await cache.invalidateWalletCache(result.payerId)

  publishEvent(TOPICS.REIMBURSEMENT_SETTLED, {
    splitId,
    debtorUserId,
    payerId: result.payerId,
    amount: result.reimbursement.amount,
  }).catch(() => {})

  return result
}

module.exports = {
  createExpense,
  getExpenses,
  getPendingReimbursements,
  settleReimbursement,
}
