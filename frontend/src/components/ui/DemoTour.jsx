import React, { useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ChevronLeft,
  ChevronRight,
  X,
  Compass,
  CheckCircle2,
  Sparkles,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

const BASE_STEPS = [
  {
    route: '/dashboard',
    title: 'Welcome to Nexus Wallet',
    description:
      'This is your live command center. Track your current balance, quick-launch deposits, withdrawals, or transfers, and inspect recent transaction charts at a glance.',
    tip: 'Tip: Every action below updates PostgreSQL with ACID transactions and double-entry ledger records.',
  },
  {
    route: '/wallet',
    title: 'Wallet Control Center',
    description:
      'Add simulated funds, withdraw money, or test the security Freeze / Unfreeze toggle. While frozen, all outgoing and incoming wallet mutations are blocked.',
    tip: 'Try: Click Deposit to add ₹500 and watch the balance update immediately.',
  },
  {
    route: '/send-money',
    title: 'Send Money (Idempotent P2P)',
    description:
      'Transfer funds atomically to another wallet. Notice the unique Idempotency-Key header generated per request—retries with the same key never charge you twice.',
    tip: 'Try: Pick a Saved Beneficiary on the right (like Priya or Rohan) to autofill their wallet ID.',
  },
  {
    route: '/split-expense',
    title: 'Split Group Expenses',
    description:
      'Record shared bills (dinner, flights, movies) and split costs with friends. Your personal share is tracked separately from money paid on behalf of others.',
    tip: 'Tip: Personal share + all friend shares must equal the total bill amount.',
  },
  {
    route: '/reimbursements',
    title: 'Reimbursements Manager',
    description:
      'See who owes you under "Owed to Me" and what you owe under "I Owe". Clicking "Settle via Wallet" executes a row-locked transfer and marks the split SETTLED.',
    tip: 'Try: Switch to the "I Owe" tab to settle a pending split in one click.',
  },
  {
    route: '/analytics',
    title: 'Monthly Spending Analytics',
    description:
      'Unlike basic wallets, Nexus isolates your true personal spending from money fronted for friends, complete with category breakdown and daily cash flow trends.',
    tip: 'Tip: Use the month/year dropdowns to inspect any billing period.',
  },
  {
    route: '/transactions',
    title: 'Double-Entry Transactions Ledger',
    description:
      'Filter by type (Deposit, Withdrawal, Transfer, Reimbursement), sort by date or amount, search by Reference ID, and verify every balance-after snapshot.',
    tip: 'Tip: Click any Reference ID copy button to share or audit a transaction.',
  },
  {
    route: '/friends',
    title: 'Friends & Contacts',
    description:
      'Search registered users by name, email, or phone to create reciprocal friendships used in Split Expense.',
    tip: 'Demo accounts already connected: acc1@gmail.com, acc2@gmail.com, acc3@gmail.com.',
  },
  {
    route: '/beneficiaries',
    title: 'Saved Beneficiaries',
    description:
      'Bookmark trusted recipients with nicknames so you never have to memorize wallet IDs when sending money.',
    tip: 'Try: Save or remove a beneficiary and see it sync on the Send Money page.',
  },
  {
    route: '/notifications',
    title: 'Real-Time Notifications',
    description:
      'Deposits, transfers, bill splits, and settlements automatically generate notifications here. Use "Mark All as Read" to clear your navbar badge.',
    tip: 'Demo Pass for all 3 accounts (acc1 / acc2 / acc3 @gmail.com): Vitthal23@',
  },
]

const ADMIN_STEP = {
  route: '/admin',
  title: 'Admin Operations Portal',
  description:
    'Because you are signed in as ADMIN (acc1@gmail.com), you can inspect platform-wide volume, frozen wallets, live PostgreSQL pool metrics, Redis status, and search all users.',
  tip: 'Try: Refresh Metrics to view live database pool counts.',
}

const DemoTour = ({ isOpen, stepIndex, setStepIndex, onClose }) => {
  const navigate = useNavigate()
  const { user } = useAuth()

  const steps = useMemo(() => {
    return user?.role === 'ADMIN' ? [...BASE_STEPS, ADMIN_STEP] : BASE_STEPS
  }, [user?.role])

  const currentStep = steps[stepIndex] || steps[0]
  const isFirst = stepIndex === 0
  const isLast = stepIndex === steps.length - 1
  const progress = ((stepIndex + 1) / steps.length) * 100

  useEffect(() => {
    if (isOpen && currentStep?.route) {
      navigate(currentStep.route)
    }
  }, [isOpen, stepIndex, currentStep?.route, navigate])

  const handleNext = () => {
    if (isLast) {
      onClose(true)
    } else {
      setStepIndex((prev) => prev + 1)
    }
  }

  const handlePrev = () => {
    if (!isFirst) {
      setStepIndex((prev) => prev - 1)
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: 0.96 }}
          transition={{ duration: 0.2 }}
          className="fixed bottom-5 right-5 z-50 w-[calc(100vw-2.5rem)] max-w-sm rounded-2xl border border-pink-500/30 bg-zinc-900/95 p-5 shadow-2xl shadow-black/60 backdrop-blur-xl"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 text-white shadow-md">
                <Compass className="h-4 w-4" />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-pink-400">
                  Interactive Guide · Step {stepIndex + 1} of {steps.length}
                </p>
                <h3 className="text-sm font-bold text-white leading-tight">{currentStep.title}</h3>
              </div>
            </div>

            <button
              onClick={() => onClose(true)}
              title="Close walkthrough"
              className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Progress Bar */}
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>

          {/* Content */}
          <p className="mt-3 text-xs leading-relaxed text-zinc-300">{currentStep.description}</p>

          <div className="mt-3 flex items-start gap-2 rounded-xl border border-indigo-500/20 bg-indigo-500/10 p-2.5 text-[11px] text-indigo-200">
            <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-400" />
            <span>{currentStep.tip}</span>
          </div>

          {isLast && (
            <div className="mt-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-2.5 text-[11px] text-emerald-200 space-y-1">
              <p className="font-semibold text-emerald-300">Demo Accounts (Password: Vitthal23@)</p>
              <p className="font-mono text-[10px]">
                acc1@gmail.com (ADMIN) · acc2@gmail.com · acc3@gmail.com
              </p>
            </div>
          )}

          {/* Controls */}
          <div className="mt-4 flex items-center justify-between gap-2">
            <button
              onClick={() => onClose(true)}
              className="text-xs font-medium text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
            >
              Skip Tour
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={handlePrev}
                disabled={isFirst}
                className="flex items-center gap-1 rounded-xl border border-zinc-700 bg-zinc-800/80 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-zinc-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Back
              </button>
              <button
                onClick={handleNext}
                className="flex items-center gap-1 rounded-xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 px-3.5 py-1.5 text-xs font-bold text-white shadow-lg shadow-pink-500/20 hover:opacity-95 transition-opacity cursor-pointer"
              >
                {isLast ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Finish
                  </>
                ) : (
                  <>
                    Next
                    <ChevronRight className="h-3.5 w-3.5" />
                  </>
                )}
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default DemoTour
