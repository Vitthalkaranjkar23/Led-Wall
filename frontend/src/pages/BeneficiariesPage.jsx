import React, { useState, useEffect } from 'react'
import axiosClient from '../api/axiosClient'
import toast from 'react-hot-toast'
import { UserCheck, Plus, Trash2, ShieldCheck, Search } from 'lucide-react'

const BeneficiariesPage = () => {
  const [beneficiaries, setBeneficiaries] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  const [email, setEmail] = useState('')
  const [nickname, setNickname] = useState('')

  useEffect(() => {
    fetchBeneficiaries()
  }, [])

  const fetchBeneficiaries = async () => {
    setLoading(true)
    try {
      const res = await axiosClient.get('/beneficiaries')
      setBeneficiaries(res.data.data || [])
    } catch (err) {
      toast.error('Failed to load beneficiaries')
    } finally {
      setLoading(false)
    }
  }

  const handleAdd = async (e) => {
    e.preventDefault()
    if (!email) return

    setSubmitting(true)
    try {
      await axiosClient.post('/beneficiaries', { email, nickname })
      toast.success('Beneficiary added successfully!')
      setEmail('')
      setNickname('')
      fetchBeneficiaries()
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to add beneficiary'
      toast.error(msg)
    } finally {
      setSubmitting(false)
    }
  }

  const handleRemove = async (id) => {
    try {
      await axiosClient.delete(`/beneficiaries/${id}`)
      toast.success('Beneficiary removed')
      fetchBeneficiaries()
    } catch (err) {
      toast.error('Failed to remove beneficiary')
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
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
          <UserCheck className="h-6 w-6 text-indigo-400" /> Beneficiaries Directory
        </h1>
        <p className="text-xs text-zinc-400 mt-1">
          Save verified payment recipients for fast, zero-latency transfers.
        </p>
      </div>

      {/* Add Form */}
      <div className="p-6 rounded-2xl border border-zinc-800 bg-zinc-900/60 backdrop-blur-sm space-y-4">
        <h2 className="text-sm font-bold text-white flex items-center gap-2">
          <Plus className="h-4 w-4 text-indigo-400" /> Add New Beneficiary
        </h2>

        <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input
            type="email"
            placeholder="User Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-2.5 text-xs text-white focus:border-indigo-500 focus:outline-none"
            required
          />
          <input
            type="text"
            placeholder="Nickname (Optional)"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            className="rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-2.5 text-xs text-white focus:border-indigo-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={submitting}
            className="py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-bold text-xs shadow-lg shadow-indigo-500/20 hover:opacity-95 disabled:opacity-50 transition-all cursor-pointer"
          >
            {submitting ? 'Saving...' : 'Save Beneficiary'}
          </button>
        </form>
      </div>

      {/* List */}
      <div className="p-6 rounded-2xl border border-zinc-800 bg-zinc-900/60 backdrop-blur-sm space-y-4">
        <h2 className="text-sm font-bold text-white">Your Saved Beneficiaries ({beneficiaries.length})</h2>

        {beneficiaries.length === 0 ? (
          <p className="text-xs text-zinc-500 italic">No saved beneficiaries yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {beneficiaries.map((b) => (
              <div
                key={b.id}
                className="p-4 rounded-xl border border-zinc-800 bg-zinc-950 flex items-center justify-between gap-3"
              >
                <div>
                  <h3 className="text-xs font-bold text-white">{b.nickname || b.beneficiary_name}</h3>
                  <p className="text-[10px] text-zinc-400">{b.beneficiary_email}</p>
                  <span className="text-[10px] font-mono text-indigo-400 block mt-1">Wallet ID: WLT-{b.wallet_id}</span>
                </div>

                <button
                  onClick={() => handleRemove(b.id)}
                  className="p-2 rounded-lg border border-red-500/20 bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-all cursor-pointer"
                  title="Remove beneficiary"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default BeneficiariesPage
