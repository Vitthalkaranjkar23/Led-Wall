require('dotenv').config()

const bcrypt = require('bcrypt')
const { pool, connectDB } = require('../config/db.config')
const { initDatabase } = require('./init')
const walletRepository = require('../repositories/wallet.repository')
const transactionRepository = require('../repositories/transaction.repository')
const ledgerRepository = require('../repositories/ledger.repository')
const friendRepository = require('../repositories/friend.repository')
const beneficiaryRepository = require('../repositories/beneficiary.repository')
const expenseRepository = require('../repositories/expense.repository')
const notificationRepository = require('../repositories/notification.repository')
const auditLogRepository = require('../repositories/auditLog.repository')
const withTransaction = require('../utils/withTransaction')

const DEMO_PASSWORD = process.env.DEMO_PASSWORD || 'Vitthal23@'

const DEMO_USERS = [
  { name: 'Aarav Mehta', email: 'acc1@gmail.com', phone: '+919876543201', role: 'ADMIN' },
  { name: 'Priya Sharma', email: 'acc2@gmail.com', phone: '+919876543202', role: 'USER' },
  { name: 'Rohan Verma', email: 'acc3@gmail.com', phone: '+919876543203', role: 'USER' },
]

const createOrGetUser = async (userData, hashedPassword, client) => {
  const existing = await client.query('SELECT * FROM users WHERE email = $1', [userData.email])
  if (existing.rows.length > 0) {
    return { user: existing.rows[0], created: false }
  }

  const { rows } = await client.query(
    `INSERT INTO users (name, email, password, phone, role)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [userData.name, userData.email, hashedPassword, userData.phone, userData.role]
  )
  return { user: rows[0], created: true }
}

const seedDemoData = async () => {
  await connectDB()
  await initDatabase()

  const hashedPassword = await bcrypt.hash(DEMO_PASSWORD, 10)

  // Check if all demo accounts already exist with transactions
  const existingCheck = await pool.query(
    `SELECT u.email, COUNT(t.id)::int AS tx_count
     FROM users u
     LEFT JOIN wallets w ON w.user_id = u.id
     LEFT JOIN transactions t ON t.wallet_id = w.id
     WHERE u.email = ANY($1)
     GROUP BY u.email`,
    [DEMO_USERS.map((u) => u.email)]
  )

  if (existingCheck.rows.length === 3 && existingCheck.rows.every((r) => r.tx_count > 0)) {
    console.log('Demo accounts (acc1, acc2, acc3) are already seeded with data. Skipping.')
    await pool.end()
    return
  }

  const summary = await withTransaction(async (client) => {
    // 1. Create demo users & wallets
    const users = {}
    const wallets = {}

    for (const u of DEMO_USERS) {
      const { user, created } = await createOrGetUser(u, hashedPassword, client)
      users[u.email] = user

      let wallet = await walletRepository.findByUserId(user.id, client)
      if (!wallet) {
        wallet = await walletRepository.createWallet({ userId: user.id }, client)
      }
      wallets[u.email] = wallet

      if (created) {
        await auditLogRepository.createLog(
          { userId: user.id, action: 'USER_REGISTERED', entity: 'users', entityId: user.id },
          client
        )
      }
    }

    const u1 = users['acc1@gmail.com']
    const u2 = users['acc2@gmail.com']
    const u3 = users['acc3@gmail.com']

    const w1 = wallets['acc1@gmail.com']
    const w2 = wallets['acc2@gmail.com']
    const w3 = wallets['acc3@gmail.com']

    // Reset balances in case of partial prior setup
    const bal = {
      u1: Number(w1.balance),
      u2: Number(w2.balance),
      u3: Number(w3.balance),
    }

    // Helper: record deposit/withdrawal
    const recordSingleTx = async ({ userId, walletId, balKey, type, entryType, amount, description }) => {
      const newBalance = entryType === 'CREDIT' ? bal[balKey] + amount : bal[balKey] - amount
      bal[balKey] = newBalance

      const tx = await transactionRepository.createTransaction(
        { walletId, type, status: 'SUCCESS', amount, balanceAfter: newBalance, description },
        client
      )
      await ledgerRepository.createLedgerEntry(
        { transactionId: tx.id, walletId, entryType, amount, balanceAfter: newBalance },
        client
      )
      await walletRepository.updateBalance({ walletId, newBalance }, client)
      await notificationRepository.createNotification(
        {
          userId,
          type,
          title: type === 'DEPOSIT' ? 'Deposit Successful' : 'Withdrawal Successful',
          message: `₹${amount.toFixed(2)} ${type === 'DEPOSIT' ? 'deposited to' : 'withdrawn from'} your wallet`,
          metadata: { amount, referenceId: tx.reference_id },
        },
        client
      )
      return tx
    }

    // Helper: record P2P transfer
    const recordTransfer = async ({
      fromUser,
      toUser,
      fromWallet,
      toWallet,
      fromKey,
      toKey,
      amount,
      description,
      debitType = 'TRANSFER_DEBIT',
      creditType = 'TRANSFER_CREDIT',
    }) => {
      bal[fromKey] -= amount
      bal[toKey] += amount

      const debitTx = await transactionRepository.createTransaction(
        {
          walletId: fromWallet.id,
          type: debitType,
          status: 'SUCCESS',
          amount,
          balanceAfter: bal[fromKey],
          description,
          relatedWalletId: toWallet.id,
        },
        client
      )
      await ledgerRepository.createLedgerEntry(
        { transactionId: debitTx.id, walletId: fromWallet.id, entryType: 'DEBIT', amount, balanceAfter: bal[fromKey] },
        client
      )

      const creditTx = await transactionRepository.createTransaction(
        {
          walletId: toWallet.id,
          type: creditType,
          status: 'SUCCESS',
          amount,
          balanceAfter: bal[toKey],
          description,
          relatedWalletId: fromWallet.id,
        },
        client
      )
      await ledgerRepository.createLedgerEntry(
        { transactionId: creditTx.id, walletId: toWallet.id, entryType: 'CREDIT', amount, balanceAfter: bal[toKey] },
        client
      )

      await walletRepository.updateBalance({ walletId: fromWallet.id, newBalance: bal[fromKey] }, client)
      await walletRepository.updateBalance({ walletId: toWallet.id, newBalance: bal[toKey] }, client)

      await notificationRepository.createNotification(
        {
          userId: fromUser.id,
          type: debitType,
          title: debitType === 'REIMBURSEMENT_PAYMENT' ? 'Reimbursement Settled' : 'Transfer Sent',
          message: `₹${amount.toFixed(2)} sent to ${toUser.name} (${description})`,
          metadata: { amount, referenceId: debitTx.reference_id },
        },
        client
      )
      await notificationRepository.createNotification(
        {
          userId: toUser.id,
          type: creditType,
          title: creditType === 'REIMBURSEMENT_RECEIVED' ? 'Reimbursement Received' : 'Money Received',
          message: `₹${amount.toFixed(2)} received from ${fromUser.name} (${description})`,
          metadata: { amount, referenceId: creditTx.reference_id },
        },
        client
      )

      return { debitTx, creditTx }
    }

    // 2. Connect all 3 accounts as friends (reciprocal)
    await friendRepository.addFriend({ userId: u1.id, friendUserId: u2.id }, client)
    await friendRepository.addFriend({ userId: u1.id, friendUserId: u3.id }, client)
    await friendRepository.addFriend({ userId: u2.id, friendUserId: u3.id }, client)

    // 3. Save beneficiaries
    await beneficiaryRepository.addBeneficiary(
      { userId: u1.id, beneficiaryUserId: u2.id, nickname: 'Priya Roommate', accountNumber: `WLT-${w2.id}` },
      client
    )
    await beneficiaryRepository.addBeneficiary(
      { userId: u1.id, beneficiaryUserId: u3.id, nickname: 'Rohan Office', accountNumber: `WLT-${w3.id}` },
      client
    )
    await beneficiaryRepository.addBeneficiary(
      { userId: u2.id, beneficiaryUserId: u1.id, nickname: 'Aarav', accountNumber: `WLT-${w1.id}` },
      client
    )
    await beneficiaryRepository.addBeneficiary(
      { userId: u3.id, beneficiaryUserId: u1.id, nickname: 'Aarav', accountNumber: `WLT-${w1.id}` },
      client
    )

    // 4. Deposits, Transfers & Withdrawals
    await recordSingleTx({
      userId: u1.id,
      walletId: w1.id,
      balKey: 'u1',
      type: 'DEPOSIT',
      entryType: 'CREDIT',
      amount: 15000,
      description: 'Initial salary load',
    })
    await recordSingleTx({
      userId: u2.id,
      walletId: w2.id,
      balKey: 'u2',
      type: 'DEPOSIT',
      entryType: 'CREDIT',
      amount: 8000,
      description: 'Monthly savings deposit',
    })
    await recordSingleTx({
      userId: u3.id,
      walletId: w3.id,
      balKey: 'u3',
      type: 'DEPOSIT',
      entryType: 'CREDIT',
      amount: 6000,
      description: 'Freelance payout',
    })

    await recordTransfer({
      fromUser: u1,
      toUser: u2,
      fromWallet: w1,
      toWallet: w2,
      fromKey: 'u1',
      toKey: 'u2',
      amount: 2500,
      description: 'Apartment rent share',
    })

    await recordSingleTx({
      userId: u1.id,
      walletId: w1.id,
      balKey: 'u1',
      type: 'WITHDRAWAL',
      entryType: 'DEBIT',
      amount: 1200,
      description: 'ATM cash withdrawal',
    })

    await recordTransfer({
      fromUser: u2,
      toUser: u3,
      fromWallet: w2,
      toWallet: w3,
      fromKey: 'u2',
      toKey: 'u3',
      amount: 800,
      description: 'Concert tickets',
    })

    // 5. Split Expenses & Reimbursements
    // Expense 1: Aarav paid ₹3,000 for Weekend Goa Dinner (Priya SETTLED ₹1,000, Rohan PENDING ₹1,000)
    const exp1 = await expenseRepository.createExpense(
      { payerId: u1.id, totalAmount: 3000, personalShare: 1000, category: 'Food', description: 'Weekend Goa Dinner' },
      client
    )
    const exp1SplitPriya = await expenseRepository.createExpenseSplit(
      { expenseId: exp1.id, userId: u2.id, amountOwed: 1000 },
      client
    )
    await expenseRepository.createExpenseSplit({ expenseId: exp1.id, userId: u3.id, amountOwed: 1000 }, client)

    const { debitTx: settleTx } = await recordTransfer({
      fromUser: u2,
      toUser: u1,
      fromWallet: w2,
      toWallet: w1,
      fromKey: 'u2',
      toKey: 'u1',
      amount: 1000,
      description: 'Reimbursement for Weekend Goa Dinner',
      debitType: 'REIMBURSEMENT_PAYMENT',
      creditType: 'REIMBURSEMENT_RECEIVED',
    })
    await expenseRepository.updateSplitPayment({ splitId: exp1SplitPriya.id, amountPaid: 1000, status: 'SETTLED' }, client)
    await expenseRepository.createReimbursement(
      {
        expenseId: exp1.id,
        expenseSplitId: exp1SplitPriya.id,
        fromUserId: u2.id,
        toUserId: u1.id,
        amount: 1000,
        transactionId: settleTx.id,
      },
      client
    )

    // Expense 2: Aarav paid ₹2,400 for Flight Booking Share (both Priya & Rohan PENDING ₹800 each)
    const exp2 = await expenseRepository.createExpense(
      { payerId: u1.id, totalAmount: 2400, personalShare: 800, category: 'Travel', description: 'Flight Booking Share' },
      client
    )
    await expenseRepository.createExpenseSplit({ expenseId: exp2.id, userId: u2.id, amountOwed: 800 }, client)
    await expenseRepository.createExpenseSplit({ expenseId: exp2.id, userId: u3.id, amountOwed: 800 }, client)

    // Expense 3: Priya paid ₹1,500 for Movie & Snacks (Aarav & Rohan PENDING ₹500 each)
    const exp3 = await expenseRepository.createExpense(
      { payerId: u2.id, totalAmount: 1500, personalShare: 500, category: 'Entertainment', description: 'Movie & Snacks' },
      client
    )
    await expenseRepository.createExpenseSplit({ expenseId: exp3.id, userId: u1.id, amountOwed: 500 }, client)
    await expenseRepository.createExpenseSplit({ expenseId: exp3.id, userId: u3.id, amountOwed: 500 }, client)

    await notificationRepository.createNotification(
      {
        userId: u1.id,
        type: 'EXPENSE_SPLIT',
        title: 'New Expense Split Request',
        message: 'Priya added you to "Movie & Snacks": ₹500.00',
        metadata: { expenseId: exp3.id, amount: 500, payerId: u2.id },
      },
      client
    )
    await notificationRepository.createNotification(
      {
        userId: u2.id,
        type: 'EXPENSE_SPLIT',
        title: 'New Expense Split Request',
        message: 'Aarav added you to "Flight Booking Share": ₹800.00',
        metadata: { expenseId: exp2.id, amount: 800, payerId: u1.id },
      },
      client
    )
    await notificationRepository.createNotification(
      {
        userId: u3.id,
        type: 'EXPENSE_SPLIT',
        title: 'New Expense Split Request',
        message: 'Aarav added you to "Weekend Goa Dinner": ₹1000.00',
        metadata: { expenseId: exp1.id, amount: 1000, payerId: u1.id },
      },
      client
    )

    return [
      { email: u1.email, role: u1.role, walletId: w1.id, balance: bal.u1 },
      { email: u2.email, role: u2.role, walletId: w2.id, balance: bal.u2 },
      { email: u3.email, role: u3.role, walletId: w3.id, balance: bal.u3 },
    ]
  })

  console.log('\nDemo data seeded successfully! (Password for all accounts:', DEMO_PASSWORD, ')')
  console.table(summary)
  await pool.end()
}

seedDemoData().catch(async (err) => {
  console.error('Seed failed:', err.message)
  await pool.end().catch(() => {})
  process.exit(1)
})
