import React, { useState, useEffect } from 'react'
import axiosClient from '../api/axiosClient'
import toast from 'react-hot-toast'
import { HandCoins, CheckCircle2, Clock, Wallet, ArrowUpRight, ArrowDownLeft } from 'lucide-react'

const ReimbursementsPage = () => {
  const [activeTab, setActiveTab] = useState('owedToMe') // 'owedToMe' | 'iOwe'
  const [data, setData] = useState({ owedToMe: [], iOwe: [] })
  const [loading, setLoading] = useState(true)
  const [settlingId, setSettlingId] = useState(null)

  useEffect(() => {
    fetchReimbursements()
  }, [])

  const fetchReimbursements = async () => {
    setLoading(true)
    try {
      const res = await axiosClient.get('/expenses/reimbursements/pending')
      setData(res.data.data || { owedToMe: [], iOwe: [] })
    } catch (err) {
      toast.error('Failed to load reimbursements')
    } finally {
      setLoading(false)
    }
  }

  const handleSettle = async (splitId) => {
    setSettlingId(splitId)
    try {
      await axiosClient.post(`/expenses/reimbursements/${splitId}/settle`)
      toast.success('Reimbursement settled successfully via wallet transfer!')
      fetchReimbursements()
    } catch (err) {
      const msg = err.response?.data?.message || 'Settlement failed'
      toast.error(msg)
    } finally {
      setSettlingId(null)
    }
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-purple-500 border-t-transparent"></div>
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
          <HandCoins className="h-6 w-6 text-pink-400" /> Reimbursements Manager
        </h1>
        <p className="text-xs text-zinc-400 mt-1">
          Track pending split bill reimbursements. Settle dues instantly via atomic wallet-to-wallet transfer.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-3 border-b border-zinc-800 pb-3">
        <button
          onClick={() => setActiveTab('owedToMe')}
          className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'owedToMe'
              ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/20'
              : 'bg-zinc-900 text-zinc-400 hover:text-white'
          }`}
        >
          <ArrowDownLeft className="h-4 w-4 text-emerald-400" />
          Owed to Me ({data.owedToMe?.length || 0})
        </button>

        <button
          onClick={() => setActiveTab('iOwe')}
          className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'iOwe'
              ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/20'
              : 'bg-zinc-900 text-zinc-400 hover:text-white'
          }`}
        >
          <ArrowUpRight className="h-4 w-4 text-pink-400" />
          I Owe ({data.iOwe?.length || 0})
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'owedToMe' ? (
        <div className="space-y-4">
          {data.owedToMe.length === 0 ? (
            <div className="p-8 text-center rounded-2xl border border-zinc-800 bg-zinc-900/40 text-zinc-500 text-sm">
              No pending reimbursements owed to you right now.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.owedToMe.map((item) => (
                <div
                  key={item.split_id}
                  className="p-5 rounded-2xl border border-zinc-800 bg-zinc-900/60 backdrop-blur-sm space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20 uppercase">
                      {item.category}
                    </span>
                    <span className="text-xs text-zinc-500 flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" /> Pending
                    </span>
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-white">{item.description || 'Split Bill'}</h3>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Debtor: <span className="text-zinc-200 font-semibold">{item.debtor_name}</span> ({item.debtor_email})
                    </p>
                  </div>

                  <div className="pt-3 border-t border-zinc-800/80 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-zinc-500 block uppercase">Pending Amount</span>
                      <span className="text-lg font-extrabold text-emerald-400">₹{Number(item.pending_amount).toFixed(2)}</span>
                    </div>
                    <span className="text-xs text-zinc-500 italic">Awaiting payment</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {data.iOwe.length === 0 ? (
            <div className="p-8 text-center rounded-2xl border border-zinc-800 bg-zinc-900/40 text-zinc-500 text-sm">
              You have no pending reimbursements to pay!
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.iOwe.map((item) => (
                <div
                  key={item.split_id}
                  className="p-5 rounded-2xl border border-zinc-800 bg-zinc-900/60 backdrop-blur-sm space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-pink-500/10 text-pink-400 border border-pink-500/20 uppercase">
                      {item.category}
                    </span>
                    <span className="text-xs text-zinc-500 flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" /> Due
                    </span>
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-white">{item.description || 'Split Bill'}</h3>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Creditor: <span className="text-zinc-200 font-semibold">{item.creditor_name}</span> ({item.creditor_email})
                    </p>
                  </div>

                  <div className="pt-3 border-t border-zinc-800/80 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-zinc-500 block uppercase">Amount Owed</span>
                      <span className="text-lg font-extrabold text-pink-400">₹{Number(item.pending_amount).toFixed(2)}</span>
                    </div>

                    <button
                      onClick={() => handleSettle(item.split_id)}
                      disabled={settlingId === item.split_id}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-xs font-bold shadow-lg shadow-emerald-500/20 hover:opacity-95 disabled:opacity-50 transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <Wallet className="h-3.5 w-3.5" />
                      {settlingId === item.split_id ? 'Settling...' : 'Settle via Wallet'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default ReimbursementsPage
