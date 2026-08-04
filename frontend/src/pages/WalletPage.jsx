import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import axiosClient from '../api/axiosClient'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import AnimatedCounter from '../components/ui/AnimatedCounter'
import CopyButton from '../components/ui/CopyButton'
import Modal from '../components/ui/Modal'
import ConfirmModal from '../components/ui/ConfirmModal'
import Input from '../components/ui/Input'
import { CardSkeleton } from '../components/ui/Skeleton'
import { Wallet, ArrowUpRight, ArrowDownRight, ArrowLeftRight, Snowflake, Sun, ShieldAlert } from 'lucide-react'
import toast from 'react-hot-toast'

const WalletPage = () => {
  const queryClient = useQueryClient()
  const [activeModal, setActiveModal] = useState(null) // 'deposit' | 'withdraw' | 'transfer'
  const [confirmType, setConfirmType] = useState(null) // 'freeze' | 'unfreeze'
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [recipientWalletId, setRecipientWalletId] = useState('')

  const { data: wallet, isLoading } = useQuery({
    queryKey: ['wallet'],
    queryFn: async () => {
      const res = await axiosClient.get('/wallet')
      return res.data.data.wallet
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
      setActiveModal(null)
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
      setActiveModal(null)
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
      setActiveModal(null)
      resetForm()
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Transfer failed'),
  })

  const freezeMutation = useMutation({
    mutationFn: async () => {
      const res = await axiosClient.patch('/wallet/freeze')
      return res.data
    },
    onSuccess: (data) => {
      toast.success('Wallet has been frozen')
      queryClient.invalidateQueries({ queryKey: ['wallet'] })
      setConfirmType(null)
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to freeze wallet'),
  })

  const unfreezeMutation = useMutation({
    mutationFn: async () => {
      const res = await axiosClient.patch('/wallet/unfreeze')
      return res.data
    },
    onSuccess: (data) => {
      toast.success('Wallet unfrozen successfully')
      queryClient.invalidateQueries({ queryKey: ['wallet'] })
      setConfirmType(null)
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to unfreeze wallet'),
  })

  const resetForm = () => {
    setAmount('')
    setDescription('')
    setRecipientWalletId('')
  }

  const handleFormSubmit = (e) => {
    e.preventDefault()
    const num = parseFloat(amount)
    if (isNaN(num) || num <= 0) {
      toast.error('Enter a valid amount')
      return
    }

    if (activeModal === 'deposit') {
      depositMutation.mutate({ amount: num, description })
    } else if (activeModal === 'withdraw') {
      withdrawMutation.mutate({ amount: num, description })
    } else if (activeModal === 'transfer') {
      const recId = parseInt(recipientWalletId, 10)
      if (isNaN(recId) || recId <= 0) {
        toast.error('Enter a valid recipient wallet ID')
        return
      }
      transferMutation.mutate({ recipient_wallet_id: recId, amount: num, description })
    }
  }

  if (isLoading) {
    return <CardSkeleton />
  }

  const isFrozen = wallet?.status === 'FROZEN'

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight">Wallet Control Center</h1>
        <p className="text-sm text-zinc-400">Manage balances, instant deposits, transfers, and security controls</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Card */}
        <Card className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl gradient-bg shadow-lg shadow-pink-500/25 text-white">
                <Wallet className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">Primary Account</h2>
                <div className="flex items-center gap-2 text-xs text-zinc-400">
                  <span>ID: #{wallet?.id}</span>
                  <CopyButton text={wallet?.id?.toString()} />
                </div>
              </div>
            </div>
            <Badge variant={isFrozen ? 'frozen' : 'active'}>{wallet?.status}</Badge>
          </div>

          <div className="space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Available Funds</span>
            <div className="text-4xl font-extrabold text-white">
              <AnimatedCounter value={wallet?.balance} />
            </div>
          </div>

          {/* Wallet Action Buttons */}
          <div className="flex flex-wrap gap-3 pt-2">
            <Button
              variant="gradient"
              icon={ArrowDownRight}
              onClick={() => setActiveModal('deposit')}
              disabled={isFrozen}
            >
              Deposit
            </Button>
            <Button
              variant="secondary"
              icon={ArrowUpRight}
              onClick={() => setActiveModal('withdraw')}
              disabled={isFrozen}
            >
              Withdraw
            </Button>
            <Button
              variant="outline"
              icon={ArrowLeftRight}
              onClick={() => setActiveModal('transfer')}
              disabled={isFrozen}
            >
              Transfer
            </Button>
          </div>
        </Card>

        {/* Security Controls Card */}
        <Card title="Security Controls" subtitle="Lock & safety state" className="space-y-4">
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-400">Status</span>
              <span className={`font-semibold ${isFrozen ? 'text-blue-400' : 'text-emerald-400'}`}>{wallet?.status}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-400">Currency</span>
              <span className="font-semibold text-zinc-200">{wallet?.currency}</span>
            </div>
          </div>

          {isFrozen ? (
            <Button
              variant="secondary"
              icon={Sun}
              className="w-full text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/10"
              onClick={() => setConfirmType('unfreeze')}
              loading={unfreezeMutation.isPending}
            >
              Unfreeze Wallet
            </Button>
          ) : (
            <Button
              variant="outline"
              icon={Snowflake}
              className="w-full text-blue-400 border-blue-500/30 hover:bg-blue-500/10"
              onClick={() => setConfirmType('freeze')}
              loading={freezeMutation.isPending}
            >
              Freeze Wallet
            </Button>
          )}

          <p className="text-[11px] text-zinc-500 leading-relaxed">
            Freezing your wallet immediately halts all outgoing withdrawals and peer transfers until unfrozen.
          </p>
        </Card>
      </div>

      {/* Action Modal */}
      <Modal
        isOpen={!!activeModal}
        onClose={() => setActiveModal(null)}
        title={activeModal === 'deposit' ? 'Deposit Funds' : activeModal === 'withdraw' ? 'Withdraw Funds' : 'Transfer Money'}
      >
        <form onSubmit={handleFormSubmit} className="space-y-4">
          {activeModal === 'transfer' && (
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
            label="Description"
            placeholder="Reason / Reference note"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <div className="flex justify-end gap-3 pt-3 border-t border-zinc-800">
            <Button variant="secondary" onClick={() => setActiveModal(null)}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="gradient"
              loading={depositMutation.isPending || withdrawMutation.isPending || transferMutation.isPending}
            >
              Submit {activeModal}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Confirm Freeze / Unfreeze Modal */}
      <ConfirmModal
        isOpen={!!confirmType}
        onClose={() => setConfirmType(null)}
        onConfirm={() => (confirmType === 'freeze' ? freezeMutation.mutate() : unfreezeMutation.mutate())}
        title={confirmType === 'freeze' ? 'Freeze Wallet?' : 'Unfreeze Wallet?'}
        message={
          confirmType === 'freeze'
            ? 'Are you sure you want to freeze your wallet? This will block all outgoing transactions until unfrozen.'
            : 'Are you sure you want to restore full transaction features to your wallet?'
        }
        confirmText={confirmType === 'freeze' ? 'Freeze' : 'Unfreeze'}
        variant={confirmType === 'freeze' ? 'danger' : 'gradient'}
        loading={freezeMutation.isPending || unfreezeMutation.isPending}
      />
    </div>
  )
}

export default WalletPage
