import React, { useState, useEffect } from 'react'
import axiosClient from '../api/axiosClient'
import toast from 'react-hot-toast'
import { Split, Plus, Trash2, ShieldCheck, DollarSign, Users, AlertCircle } from 'lucide-react'

const CATEGORIES = ['Food', 'Shopping', 'Travel', 'Bills', 'Entertainment', 'Healthcare', 'Education', 'Other']

const SplitExpensePage = () => {
  const [friends, setFriends] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  const [totalAmount, setTotalAmount] = useState('')
  const [personalShare, setPersonalShare] = useState('')
  const [category, setCategory] = useState('Food')
  const [description, setDescription] = useState('')
  const [splits, setSplits] = useState([])

  useEffect(() => {
    fetchFriends()
  }, [])

  const fetchFriends = async () => {
    try {
      const res = await axiosClient.get('/friends')
      setFriends(res.data.data || [])
    } catch (err) {
      toast.error('Failed to load friends list')
    } finally {
      setLoading(false)
    }
  }

  const handleAddSplitRow = () => {
    setSplits([...splits, { userEmail: '', amount: '' }])
  }

  const handleRemoveSplitRow = (index) => {
    setSplits(splits.filter((_, i) => i !== index))
  }

  const handleSplitChange = (index, field, value) => {
    const updated = [...splits]
    updated[index][field] = value
    setSplits(updated)
  }

  const calculatedFriendsTotal = splits.reduce((sum, s) => sum + (parseFloat(s.amount) || 0), 0)
  const totalEntered = (parseFloat(personalShare) || 0) + calculatedFriendsTotal
  const isMatch = Math.abs(totalEntered - (parseFloat(totalAmount) || 0)) < 0.01 && (parseFloat(totalAmount) || 0) > 0

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!isMatch) {
      toast.error(`Personal share (₹${personalShare || 0}) + Friend splits (₹${calculatedFriendsTotal}) must equal Total Bill (₹${totalAmount || 0})`)
      return
    }

    setSubmitting(true)
    try {
      const formattedSplits = splits.map((s) => ({
        userEmail: s.userEmail.trim(),
        amount: parseFloat(s.amount),
      }))

      await axiosClient.post('/expenses', {
        totalAmount: parseFloat(totalAmount),
        personalShare: parseFloat(personalShare),
        category,
        description,
        splits: formattedSplits,
      })

      toast.success('Split expense created successfully!')
      setTotalAmount('')
      setPersonalShare('')
      setDescription('')
      setSplits([])
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to create split expense'
      toast.error(msg)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
          <Split className="h-6 w-6 text-purple-400" /> Create Split Expense
        </h1>
        <p className="text-xs text-zinc-400 mt-1">
          Record shared group payments. Your personal spending will be isolated from money paid on behalf of friends.
        </p>
      </div>

      <div className="p-6 rounded-2xl border border-zinc-800 bg-zinc-900/60 backdrop-blur-sm space-y-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Total Bill Amount (₹)</label>
              <input
                type="number"
                step="0.01"
                placeholder="4000.00"
                value={totalAmount}
                onChange={(e) => setTotalAmount(e.target.value)}
                className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm text-white focus:border-purple-500 focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Your Personal Share (₹)</label>
              <input
                type="number"
                step="0.01"
                placeholder="1000.00"
                value={personalShare}
                onChange={(e) => setPersonalShare(e.target.value)}
                className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm text-white focus:border-purple-500 focus:outline-none"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm text-white focus:border-purple-500 focus:outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Description</label>
              <input
                type="text"
                placeholder="Restaurant dinner with friends"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm text-white focus:border-purple-500 focus:outline-none"
                required
              />
            </div>
          </div>

          {/* Splits Breakdown Section */}
          <div className="space-y-3 pt-4 border-t border-zinc-800">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Users className="h-4 w-4 text-purple-400" /> Friend Shares Allocation
              </h3>
              <button
                type="button"
                onClick={handleAddSplitRow}
                className="px-3 py-1.5 rounded-lg border border-purple-500/30 bg-purple-500/10 text-purple-300 text-xs font-semibold hover:bg-purple-500/20 flex items-center gap-1 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" /> Add Friend
              </button>
            </div>

            {splits.length === 0 ? (
              <p className="text-xs text-zinc-500 italic p-3 rounded-xl border border-dashed border-zinc-800 text-center">
                Click "Add Friend" to split the bill with friends.
              </p>
            ) : (
              <div className="space-y-2">
                {splits.map((s, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="email"
                      placeholder="Friend's Registered Email"
                      value={s.userEmail}
                      onChange={(e) => handleSplitChange(idx, 'userEmail', e.target.value)}
                      className="flex-1 rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-xs text-white focus:border-purple-500 focus:outline-none"
                      required
                    />
                    <input
                      type="number"
                      step="0.01"
                      placeholder="Amount (₹)"
                      value={s.amount}
                      onChange={(e) => handleSplitChange(idx, 'amount', e.target.value)}
                      className="w-32 rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-xs text-white focus:border-purple-500 focus:outline-none"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveSplitRow(idx)}
                      className="p-2.5 rounded-xl border border-red-500/20 bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-all cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Validation Summary Bar */}
          <div className={`p-4 rounded-xl border text-xs flex items-center justify-between ${
            isMatch ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' : 'border-amber-500/30 bg-amber-500/10 text-amber-300'
          }`}>
            <div>
              <p className="font-bold">Total Bill: ₹{parseFloat(totalAmount) || 0}</p>
              <p>Personal Share: ₹{parseFloat(personalShare) || 0} | Friends Share: ₹{calculatedFriendsTotal}</p>
            </div>
            <span className="font-bold uppercase tracking-wider">{isMatch ? '✓ Balanced' : 'Mismatch'}</span>
          </div>

          <button
            type="submit"
            disabled={submitting || !isMatch}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-purple-500 via-indigo-500 to-pink-500 text-white font-bold text-sm shadow-lg shadow-purple-500/20 hover:opacity-95 disabled:opacity-50 transition-all cursor-pointer"
          >
            {submitting ? 'Creating Expense Split...' : 'Confirm & Split Expense'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default SplitExpensePage
