import React, { useState, useEffect } from 'react'
import axiosClient from '../api/axiosClient'
import toast from 'react-hot-toast'
import { ShieldCheck, Server, Users, Wallet, Activity, Database, RefreshCcw } from 'lucide-react'

const AdminDashboardPage = () => {
  const [stats, setStats] = useState(null)
  const [health, setHealth] = useState(null)
  const [usersData, setUsersData] = useState({ users: [], total: 0 })
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetchAdminData()
  }, [])

  const fetchAdminData = async () => {
    setLoading(true)
    try {
      const [statsRes, healthRes, usersRes] = await Promise.all([
        axiosClient.get('/admin/stats'),
        axiosClient.get('/admin/health'),
        axiosClient.get('/admin/users'),
      ])
      setStats(statsRes.data.data)
      setHealth(healthRes.data.data)
      setUsersData(usersRes.data.data || { users: [], total: 0 })
    } catch (err) {
      toast.error('Failed to load admin metrics (Requires ADMIN role)')
    } finally {
      setLoading(false)
    }
  }

  const handleSearchUsers = async (e) => {
    const s = e.target.value
    setSearch(s)
    try {
      const res = await axiosClient.get(`/admin/users?search=${encodeURIComponent(s)}`)
      setUsersData(res.data.data || { users: [], total: 0 })
    } catch (err) {
      // ignore search error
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
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Title */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <ShieldCheck className="h-6 w-6 text-indigo-400" /> System Admin Operations Portal
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Real-time telemetry, transaction volume statistics, database connection pool metrics, and user management.
          </p>
        </div>

        <button
          onClick={fetchAdminData}
          className="px-4 py-2 rounded-xl bg-zinc-900 border border-zinc-700 text-xs font-semibold text-zinc-300 hover:bg-zinc-800 transition-all flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCcw className="h-3.5 w-3.5" /> Refresh Metrics
        </button>
      </div>

      {/* Metrics Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl border border-zinc-800 bg-zinc-900/60 backdrop-blur-sm">
          <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Registered Users</span>
          <p className="text-2xl font-extrabold text-white mt-1">{stats?.users?.total || 0}</p>
          <span className="text-[10px] text-indigo-400 font-semibold">{stats?.users?.active} active</span>
        </div>

        <div className="p-5 rounded-2xl border border-zinc-800 bg-zinc-900/60 backdrop-blur-sm">
          <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Total Platform Volume</span>
          <p className="text-2xl font-extrabold text-indigo-400 mt-1">₹{stats?.transactions?.total_volume?.toLocaleString('en-IN') || 0}</p>
          <span className="text-[10px] text-zinc-400">{stats?.transactions?.total_count} transactions</span>
        </div>

        <div className="p-5 rounded-2xl border border-zinc-800 bg-zinc-900/60 backdrop-blur-sm">
          <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Total Platform Balance</span>
          <p className="text-2xl font-extrabold text-emerald-400 mt-1">₹{stats?.wallets?.total_balance?.toLocaleString('en-IN') || 0}</p>
          <span className="text-[10px] text-amber-400">{stats?.wallets?.frozen} frozen wallets</span>
        </div>

        <div className="p-5 rounded-2xl border border-zinc-800 bg-zinc-900/60 backdrop-blur-sm">
          <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Bill Split Volume</span>
          <p className="text-2xl font-extrabold text-purple-400 mt-1">₹{stats?.expenses?.split_volume?.toLocaleString('en-IN') || 0}</p>
          <span className="text-[10px] text-zinc-400">{stats?.expenses?.total} expenses split</span>
        </div>
      </div>

      {/* System Infrastructure Telemetry */}
      <div className="p-6 rounded-2xl border border-zinc-800 bg-zinc-900/60 backdrop-blur-sm space-y-4">
        <h2 className="text-sm font-bold text-white flex items-center gap-2">
          <Server className="h-4 w-4 text-indigo-400" /> Infrastructure & Connectivity Telemetry
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-950 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-white flex items-center gap-1.5">
                <Database className="h-4 w-4 text-indigo-400" /> PostgreSQL Database Pool
              </span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                health?.database?.status === 'HEALTHY' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-400'
              }`}>
                {health?.database?.status}
              </span>
            </div>
            <p className="text-zinc-400">Total Connections: <span className="text-white font-mono">{health?.database?.pool_total}</span></p>
            <p className="text-zinc-400">Idle Connections: <span className="text-white font-mono">{health?.database?.pool_idle}</span></p>
            <p className="text-zinc-400">Waiting Requests: <span className="text-white font-mono">{health?.database?.pool_waiting}</span></p>
          </div>

          <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-950 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-white flex items-center gap-1.5">
                <Activity className="h-4 w-4 text-purple-400" /> Redis Cache Connection
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-purple-500/10 text-purple-400 border border-purple-500/20">
                {health?.redis?.status}
              </span>
            </div>
            <p className="text-zinc-400">Cache Strategy: Invalidation on transfer/deposit</p>
            <p className="text-zinc-400">Idempotency TTL: 24 Hours</p>
          </div>
        </div>
      </div>

      {/* Users Directory */}
      <div className="p-6 rounded-2xl border border-zinc-800 bg-zinc-900/60 backdrop-blur-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Users className="h-4 w-4 text-indigo-400" /> Registered System Users ({usersData.total})
          </h2>

          <input
            type="text"
            placeholder="Search users by name or email..."
            value={search}
            onChange={handleSearchUsers}
            className="rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none w-64"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-zinc-300">
            <thead className="bg-zinc-950 text-zinc-400 uppercase text-[10px] font-bold border-b border-zinc-800">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Wallet Status</th>
                <th className="px-4 py-3 text-right">Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {usersData.users.map((u) => (
                <tr key={u.id} className="hover:bg-zinc-950/50">
                  <td className="px-4 py-3 font-mono">{u.id}</td>
                  <td className="px-4 py-3 font-bold text-white">{u.name}</td>
                  <td className="px-4 py-3">{u.email}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      u.role === 'ADMIN' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' : 'bg-zinc-800 text-zinc-400'
                    }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      u.wallet_status === 'FROZEN' ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    }`}>
                      {u.wallet_status || 'ACTIVE'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-bold text-white">₹{Number(u.balance || 0).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default AdminDashboardPage
