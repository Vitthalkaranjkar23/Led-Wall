import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import axiosClient from '../api/axiosClient'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import AnimatedCounter from '../components/ui/AnimatedCounter'
import CopyButton from '../components/ui/CopyButton'
import { CardSkeleton, TableSkeleton } from '../components/ui/Skeleton'
import Modal from '../components/ui/Modal'
import Input from '../components/ui/Input'
import {
  Wallet,
  ArrowUpRight,
  ArrowDownRight,
  ArrowLeftRight,
  TrendingUp,
  ShieldCheck,
  Snowflake,
  Bell,
  RefreshCw,
} from 'lucide-react'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts'
import toast from 'react-hot-toast'

const COLORS = ['#ec4899', '#8b5cf6', '#d946ef', '#10b981']

const DashboardPage = () => {
  const queryClient = useQueryClient()
  const [modalType, setModalType] = useState(null) // 'deposit' | 'withdraw' | 'transfer'
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [recipientWalletId, setRecipientWalletId] = useState('')

  // 1. Fetch Wallet
  const { data: walletData, isLoading: walletLoading } = useQuery({
    queryKey: ['wallet'],
    queryFn: async () => {
      const res = await axiosClient.get('/wallet')
      return res.data.data.wallet
    },
  })

  // 2. Fetch Recent Transactions
  const { data: txData, isLoading: txLoading } = useQuery({
    queryKey: ['transactions-recent'],
    queryFn: async () => {
      const res = await axiosClient.get('/transactions?page=1&limit=10&sort_by=created_at&sort_order=desc')
      return res.data
    },
  })

  // 3. Fetch Notifications
  const { data: notifData } = useQuery({
    queryKey: ['notifications-recent'],
    queryFn: async () => {
      const res = await axiosClient.get('/notifications?page=1&limit=5')
      return res.data.data
    },
  })

  // Mutations
  const depositMutation = useMutation({
    mutationFn: async (payload) => {
      const guid = crypto.randomUUID()
      const res = await axiosClient.post('/wallet/deposit', payload, {
        headers: { 'Idempotency-Key': guid },
      })
      return res.data
    },
    onSuccess: (data) => {
      toast.success(data.message || 'Deposit successful!')
      queryClient.invalidateQueries({ queryKey: ['wallet'] })
      queryClient.invalidateQueries({ queryKey: ['transactions-recent'] })
      setModalType(null)
      resetForm()
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Deposit failed'),
  })

  const withdrawMutation = useMutation({
    mutationFn: async (payload) => {
      const guid = crypto.randomUUID()
      const res = await axiosClient.post('/wallet/withdraw', payload, {
        headers: { 'Idempotency-Key': guid },
      })
      return res.data
    },
    onSuccess: (data) => {
      toast.success(data.message || 'Withdrawal successful!')
      queryClient.invalidateQueries({ queryKey: ['wallet'] })
      queryClient.invalidateQueries({ queryKey: ['transactions-recent'] })
      setModalType(null)
      resetForm()
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Withdrawal failed'),
  })

  const transferMutation = useMutation({
    mutationFn: async (payload) => {
      const guid = crypto.randomUUID()
      const res = await axiosClient.post('/wallet/transfer', payload, {
        headers: { 'Idempotency-Key': guid },
      })
      return res.data
    },
    onSuccess: (data) => {
      toast.success(data.message || 'Transfer successful!')
      queryClient.invalidateQueries({ queryKey: ['wallet'] })
      queryClient.invalidateQueries({ queryKey: ['transactions-recent'] })
      setModalType(null)
      resetForm()
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Transfer failed'),
  })

  const resetForm = () => {
    setAmount('')
    setDescription('')
    setRecipientWalletId('')
  }

  const handleAction = (e) => {
    e.preventDefault()
    const numAmount = parseFloat(amount)
    if (isNaN(numAmount) || numAmount <= 0) {
      toast.error('Please enter a valid positive amount')
      return
    }

    if (modalType === 'deposit') {
      depositMutation.mutate({ amount: numAmount, description })
    } else if (modalType === 'withdraw') {
      withdrawMutation.mutate({ amount: numAmount, description })
    } else if (modalType === 'transfer') {
      const recId = parseInt(recipientWalletId, 10)
      if (isNaN(recId) || recId <= 0) {
        toast.error('Please enter a valid recipient wallet ID')
        return
      }
      transferMutation.mutate({ recipient_wallet_id: recId, amount: numAmount, description })
    }
  }

  // Calculate statistics from recent transactions
  const transactions = txData?.data || []
  const totalDeposits = transactions.filter((t) => t.type === 'DEPOSIT').reduce((sum, t) => sum + Number(t.amount), 0)
  const totalWithdrawals = transactions.filter((t) => t.type === 'WITHDRAWAL').reduce((sum, t) => sum + Number(t.amount), 0)
  const totalTransfers = transactions.filter((t) => t.type.includes('TRANSFER')).reduce((sum, t) => sum + Number(t.amount), 0)

  // Chart Data Preparation
  const chartData = transactions
    .slice()
    .reverse()
    .map((t, idx) => ({
      name: `Tx #${t.id}`,
      amount: Number(t.amount),
      balance: Number(t.balance_after),
      type: t.type,
    }))

  const typeDistribution = [
    { name: 'Deposits', value: totalDeposits || 500 },
    { name: 'Withdrawals', value: totalWithdrawals || 200 },
    { name: 'Transfers', value: totalTransfers || 150 },
  ]

  if (walletLoading) {
    return (
      <div className="space-y-6">
        <CardSkeleton />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      </div>
    )
  }

  const isFrozen = walletData?.status === 'FROZEN'

  return (
    <div className="space-y-8">
      {/* 1. Main Wallet Balance Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-zinc-800 bg-gradient-to-r from-zinc-900 via-zinc-900/90 to-zinc-950 p-6 md:p-8 shadow-2xl">
        <div className="absolute top-0 right-0 h-64 w-64 rounded-full bg-pink-500/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Total Balance</span>
              <Badge variant={isFrozen ? 'frozen' : 'active'}>{walletData?.status}</Badge>
            </div>

            <div className="flex items-baseline gap-2">
              <AnimatedCounter value={walletData?.balance} className="text-4xl md:text-5xl font-extrabold text-white tracking-tight gradient-text" />
            </div>

            <div className="flex items-center gap-2 pt-1 text-xs text-zinc-400">
              <span>Wallet ID: #{walletData?.id}</span>
              <CopyButton text={walletData?.id?.toString()} label="Wallet ID copied!" />
            </div>
          </div>

          {/* Quick Action Triggers */}
          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="gradient"
              size="md"
              icon={ArrowDownRight}
              onClick={() => setModalType('deposit')}
              disabled={isFrozen}
            >
              Deposit
            </Button>
            <Button
              variant="secondary"
              size="md"
              icon={ArrowUpRight}
              onClick={() => setModalType('withdraw')}
              disabled={isFrozen}
            >
              Withdraw
            </Button>
            <Button
              variant="outline"
              size="md"
              icon={ArrowLeftRight}
              onClick={() => setModalType('transfer')}
              disabled={isFrozen}
            >
              Transfer
            </Button>
          </div>
        </div>
      </div>

      {/* 2. Stat Cards Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card hover={false} className="border-l-4 border-l-emerald-500">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">Current Balance</span>
            <div className="rounded-lg bg-emerald-500/10 p-2 text-emerald-400">
              <Wallet className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 text-2xl font-bold text-white">
            <AnimatedCounter value={walletData?.balance} />
          </p>
        </Card>

        <Card hover={false} className="border-l-4 border-l-pink-500">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">Recent Deposits</span>
            <div className="rounded-lg bg-pink-500/10 p-2 text-pink-400">
              <ArrowDownRight className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 text-2xl font-bold text-white">
            <AnimatedCounter value={totalDeposits} />
          </p>
        </Card>

        <Card hover={false} className="border-l-4 border-l-purple-500">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">Recent Withdrawals</span>
            <div className="rounded-lg bg-purple-500/10 p-2 text-purple-400">
              <ArrowUpRight className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 text-2xl font-bold text-white">
            <AnimatedCounter value={totalWithdrawals} />
          </p>
        </Card>

        <Card hover={false} className="border-l-4 border-l-fuchsia-500">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">Transfers Processed</span>
            <div className="rounded-lg bg-fuchsia-500/10 p-2 text-fuchsia-400">
              <ArrowLeftRight className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 text-2xl font-bold text-white">
            <AnimatedCounter value={totalTransfers} />
          </p>
        </Card>
      </div>

      {/* 3. Analytics Charts Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Cashflow & Balance Trend Area Chart */}
        <Card title="Cashflow & Balance Growth" subtitle="Real-time transaction progression" className="lg:col-span-2">
          <div className="h-72 w-full pt-4">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="balanceGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ec4899" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#ec4899" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                  <XAxis dataKey="name" stroke="#71717a" fontSize={11} />
                  <YAxis stroke="#71717a" fontSize={11} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#18181b', borderColor: '#3f3f46', borderRadius: '0.75rem', color: '#fff' }}
                  />
                  <Area type="monotone" dataKey="balance" stroke="#ec4899" strokeWidth={2} fillOpacity={1} fill="url(#balanceGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-zinc-500">No transaction data available</div>
            )}
          </div>
        </Card>

        {/* Transaction Types Breakdown Pie Chart */}
        <Card title="Volume Distribution" subtitle="Transaction types ratio">
          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={typeDistribution} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={4} dataKey="value">
                  {typeDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#18181b', borderColor: '#3f3f46', borderRadius: '0.75rem' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex justify-center gap-4 text-xs text-zinc-400 pt-2">
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-pink-500" /> Deposits</span>
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-purple-500" /> Withdrawals</span>
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-fuchsia-500" /> Transfers</span>
            </div>
          </div>
        </Card>
      </div>

      {/* 4. Action Modal (Deposit / Withdraw / Transfer) */}
      <Modal
        isOpen={!!modalType}
        onClose={() => setModalType(null)}
        title={modalType === 'deposit' ? 'Deposit Funds' : modalType === 'withdraw' ? 'Withdraw Funds' : 'Transfer Money'}
      >
        <form onSubmit={handleAction} className="space-y-4">
          {modalType === 'transfer' && (
            <Input
              label="Recipient Wallet ID"
              type="number"
              placeholder="e.g. 2"
              value={recipientWalletId}
              onChange={(e) => setRecipientWalletId(e.target.value)}
              required
            />
          )}

          <Input
            label="Amount (₹)"
            type="number"
            step="0.01"
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />

          <Input
            label="Description (Optional)"
            placeholder="e.g. Monthly top-up"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <div className="flex justify-end gap-3 pt-3 border-t border-zinc-800">
            <Button variant="secondary" onClick={() => setModalType(null)}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="gradient"
              loading={depositMutation.isPending || withdrawMutation.isPending || transferMutation.isPending}
            >
              Confirm {modalType}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

export default DashboardPage
