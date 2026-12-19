import React, { useState, useEffect } from 'react'
import axiosClient from '../api/axiosClient'
import toast from 'react-hot-toast'
import { PieChart as PieIcon, TrendingUp, TrendingDown, DollarSign, Calendar, Layers, Activity } from 'lucide-react'
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts'

const COLORS = ['#6366f1', '#a855f7', '#ec4899', '#10b981', '#f59e0b', '#3b82f6', '#ef4444', '#8b5cf6']

const AnalyticsPage = () => {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [month, setMonth] = useState(new Date().getMonth() + 1)
  const [year, setYear] = useState(new Date().getFullYear())

  useEffect(() => {
    fetchAnalytics()
  }, [month, year])

  const fetchAnalytics = async () => {
    setLoading(true)
    try {
      const res = await axiosClient.get(`/analytics/monthly?month=${month}&year=${year}`)
      setData(res.data.data)
    } catch (err) {
      toast.error('Failed to load monthly spending analytics')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent"></div>
      </div>
    )
  }

  const summary = data?.summary || {}

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Title & Month Picker */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <PieIcon className="h-6 w-6 text-indigo-400" /> Monthly Spending Analytics
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Real-time financial intelligence isolating personal share from shared group expenses.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={month}
            onChange={(e) => setMonth(parseInt(e.target.value, 10))}
            className="rounded-xl border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-white focus:outline-none"
          >
            {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
              <option key={m} value={m}>
                {new Date(0, m - 1).toLocaleString('default', { month: 'long' })}
              </option>
            ))}
          </select>

          <select
            value={year}
            onChange={(e) => setYear(parseInt(e.target.value, 10))}
            className="rounded-xl border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-white focus:outline-none"
          >
            {[2024, 2025, 2026, 2027].map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Summary Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="p-4 rounded-2xl border border-zinc-800 bg-zinc-900/60 backdrop-blur-sm">
          <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Total Outgoing</span>
          <p className="text-lg font-extrabold text-white mt-1">₹{summary.total_outgoing}</p>
        </div>

        <div className="p-4 rounded-2xl border border-indigo-500/30 bg-indigo-500/10 backdrop-blur-sm">
          <span className="text-[10px] font-bold text-indigo-300 uppercase tracking-wider block">Personal Spend</span>
          <p className="text-lg font-extrabold text-indigo-400 mt-1">₹{summary.actual_personal_spending}</p>
        </div>

        <div className="p-4 rounded-2xl border border-purple-500/30 bg-purple-500/10 backdrop-blur-sm">
          <span className="text-[10px] font-bold text-purple-300 uppercase tracking-wider block">Paid For Others</span>
          <p className="text-lg font-extrabold text-purple-400 mt-1">₹{summary.paid_on_behalf_of_others}</p>
        </div>

        <div className="p-4 rounded-2xl border border-amber-500/30 bg-amber-500/10 backdrop-blur-sm">
          <span className="text-[10px] font-bold text-amber-300 uppercase tracking-wider block">Pending Reimb.</span>
          <p className="text-lg font-extrabold text-amber-400 mt-1">₹{summary.pending_reimbursements}</p>
        </div>

        <div className="p-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 backdrop-blur-sm">
          <span className="text-[10px] font-bold text-emerald-300 uppercase tracking-wider block">Total Income</span>
          <p className="text-lg font-extrabold text-emerald-400 mt-1">₹{summary.total_income}</p>
        </div>

        <div className="p-4 rounded-2xl border border-teal-500/30 bg-teal-500/10 backdrop-blur-sm">
          <span className="text-[10px] font-bold text-teal-300 uppercase tracking-wider block">Net Cash Flow</span>
          <p className={`text-lg font-extrabold mt-1 ${summary.net_cash_flow >= 0 ? 'text-emerald-400' : 'text-pink-400'}`}>
            ₹{summary.net_cash_flow}
          </p>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Pie Chart */}
        <div className="p-6 rounded-2xl border border-zinc-800 bg-zinc-900/60 backdrop-blur-sm space-y-4">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Layers className="h-4 w-4 text-purple-400" /> Category Breakdown (Personal Share)
          </h2>
          {data?.category_breakdown?.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-xs text-zinc-500 italic">
              No category expense data for this month.
            </div>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.category_breakdown}
                    dataKey="amount"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label={({ category, amount }) => `${category}: ₹${amount}`}
                  >
                    {data.category_breakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(val) => `₹${val}`} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Daily Cash Flow Area Chart */}
        <div className="p-6 rounded-2xl border border-zinc-800 bg-zinc-900/60 backdrop-blur-sm space-y-4">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Activity className="h-4 w-4 text-emerald-400" /> Daily Cash Flow Trend
          </h2>
          {data?.daily_trends?.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-xs text-zinc-500 italic">
              No daily transactions recorded for this month.
            </div>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.daily_trends}>
                  <defs>
                    <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="outgoingGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ec4899" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#ec4899" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                  <XAxis dataKey="date" stroke="#71717a" tick={{ fontSize: 10 }} />
                  <YAxis stroke="#71717a" tick={{ fontSize: 10 }} />
                  <Tooltip formatter={(val) => `₹${val}`} />
                  <Area type="monotone" dataKey="income" stroke="#10b981" fillOpacity={1} fill="url(#incomeGrad)" name="Income" />
                  <Area type="monotone" dataKey="outgoing" stroke="#ec4899" fillOpacity={1} fill="url(#outgoingGrad)" name="Outgoing" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default AnalyticsPage
