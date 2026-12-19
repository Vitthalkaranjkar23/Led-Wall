import React, { useState, useEffect } from 'react'
import axiosClient from '../api/axiosClient'
import toast from 'react-hot-toast'
import { Send, ShieldCheck, UserCheck, RefreshCw } from 'lucide-react'

const generateUUID = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    const v = c === 'x' ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}

const SendMoneyPage = () => {
  const [wallet, setWallet] = useState(null)
  const [beneficiaries, setBeneficiaries] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  const [recipientWalletId, setRecipientWalletId] = useState('')
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [idempotencyKey, setIdempotencyKey] = useState(generateUUID())
  const [txResult, setTxResult] = useState(null)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    try {
      const [walletRes, benRes] = await Promise.all([
        axiosClient.get('/wallet'),
        axiosClient.get('/beneficiaries'),
      ])
      setWallet(walletRes.data.data.wallet)
      setBeneficiaries(benRes.data.data || [])
    } catch (err) {
      toast.error('Failed to load wallet information')
    } finally {
      setLoading(false)
    }
  }

  const handleSelectBeneficiary = (b) => {
    if (b.wallet_id) {
      setRecipientWalletId(b.wallet_id.toString())
    }
  }

  const generateNewKey = () => {
    setIdempotencyKey(generateUUID())
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!recipientWalletId || !amount || Number(amount) <= 0) {
      toast.error('Please enter a valid recipient wallet ID and positive amount')
      return
    }

    if (wallet && Number(amount) > Number(wallet.balance)) {
      toast.error('Insufficient wallet balance')
      return
    }

    setSubmitting(true)
    setTxResult(null)

    try {
      const res = await axiosClient.post(
        '/wallet/transfer',
        {
          recipient_wallet_id: parseInt(recipientWalletId, 10),
          amount: parseFloat(amount),
          description,
        },
        {
          headers: {
            'Idempotency-Key': idempotencyKey,
          },
        }
      )

      toast.success(`Successfully transferred ₹${amount}!`)
      setTxResult(res.data.data)
      setAmount('')
      setDescription('')
      generateNewKey()
      fetchData()
    } catch (err) {
      const msg = err.response?.data?.message || 'Transfer failed'
      toast.error(msg)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent"></div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
          <Send className="h-6 w-6 text-indigo-400" /> Send Money (Simulated Transfer)
        </h1>
        <p className="text-xs text-zinc-400 mt-1">
          Atomic wallet-to-wallet transfer with row locking (`SELECT FOR UPDATE`) & double-entry ledger entries.
        </p>
      </div>

      {/* Balance Banner */}
      <div className="p-6 rounded-2xl border border-indigo-500/20 bg-indigo-500/10 backdrop-blur-md flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold text-indigo-300 uppercase tracking-wider">Available Balance</span>
          <p className="text-3xl font-extrabold text-white mt-1">₹{Number(wallet?.balance || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</p>
        </div>
        <div className="text-right">
          <span className="text-xs text-zinc-400">Your Wallet ID</span>
          <p className="text-sm font-bold text-indigo-400 mt-0.5">WLT-{wallet?.id}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Main Form */}
        <div className="md:col-span-2 p-6 rounded-2xl border border-zinc-800 bg-zinc-900/60 backdrop-blur-sm space-y-5">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Recipient Wallet ID</label>
              <input
                type="number"
                placeholder="Enter Recipient Wallet ID (e.g. 2)"
                value={recipientWalletId}
                onChange={(e) => setRecipientWalletId(e.target.value)}
                className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm text-white focus:border-indigo-500 focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Amount (₹)</label>
              <input
                type="number"
                step="0.01"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm text-white focus:border-indigo-500 focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Description (Optional)</label>
              <input
                type="text"
                placeholder="Dinner payment, rent, etc."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>

            {/* Idempotency Key Box */}
            <div className="p-3 rounded-xl border border-zinc-800 bg-zinc-950/60 flex items-center justify-between gap-2">
              <div className="overflow-hidden">
                <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider block">Idempotency-Key Header</span>
                <span className="text-xs text-indigo-400 font-mono block truncate">{idempotencyKey}</span>
              </div>
              <button
                type="button"
                onClick={generateNewKey}
                className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs flex items-center gap-1 shrink-0 cursor-pointer"
                title="Generate fresh idempotency key"
              >
                <RefreshCw className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white font-bold text-sm shadow-lg shadow-purple-500/20 hover:opacity-95 disabled:opacity-50 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {submitting ? 'Processing Transaction...' : 'Confirm & Transfer Money'}
            </button>
          </form>

          {txResult && (
            <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 text-xs space-y-1">
              <p className="font-bold flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4" /> Transfer Completed & Ledger Updated
              </p>
              <p>Reference ID: <span className="font-mono text-white">{txResult.transaction?.reference_id}</span></p>
              <p>Updated Balance: <span className="font-bold text-white">₹{txResult.balance}</span></p>
            </div>
          )}
        </div>

        {/* Quick Beneficiaries Picker */}
        <div className="p-6 rounded-2xl border border-zinc-800 bg-zinc-900/60 backdrop-blur-sm space-y-4">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <UserCheck className="h-4 w-4 text-purple-400" /> Saved Beneficiaries
          </h2>
          {beneficiaries.length === 0 ? (
            <p className="text-xs text-zinc-500 italic">No saved beneficiaries yet.</p>
          ) : (
            <div className="space-y-2">
              {beneficiaries.map((b) => (
                <button
                  key={b.id}
                  onClick={() => handleSelectBeneficiary(b)}
                  className="w-full text-left p-3 rounded-xl border border-zinc-800 bg-zinc-950 hover:border-indigo-500/50 hover:bg-zinc-900 transition-all flex items-center justify-between cursor-pointer"
                >
                  <div>
                    <p className="text-xs font-bold text-white">{b.nickname || b.beneficiary_name}</p>
                    <p className="text-[10px] text-zinc-400">{b.beneficiary_email}</p>
                  </div>
                  <span className="text-[10px] font-mono text-indigo-400">WLT-{b.wallet_id}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default SendMoneyPage
