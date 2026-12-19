import React, { useState, useEffect } from 'react'
import axiosClient from '../api/axiosClient'
import toast from 'react-hot-toast'
import { Users, Search, UserPlus, Check } from 'lucide-react'

const FriendsPage = () => {
  const [friends, setFriends] = useState([])
  const [searchResults, setSearchResults] = useState([])
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [connectingEmail, setConnectingEmail] = useState(null)

  useEffect(() => {
    fetchFriends()
  }, [])

  const fetchFriends = async () => {
    setLoading(true)
    try {
      const res = await axiosClient.get('/friends')
      setFriends(res.data.data || [])
    } catch (err) {
      toast.error('Failed to load friends list')
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = async (e) => {
    const q = e.target.value
    setQuery(q)
    if (q.trim().length < 2) {
      setSearchResults([])
      return
    }

    try {
      const res = await axiosClient.get(`/friends/search?q=${encodeURIComponent(q)}`)
      setSearchResults(res.data.data || [])
    } catch (err) {
      // Ignore search error
    }
  }

  const handleAddFriend = async (friendEmail) => {
    setConnectingEmail(friendEmail)
    try {
      await axiosClient.post('/friends', { friendEmail })
      toast.success('Friend added successfully!')
      setQuery('')
      setSearchResults([])
      fetchFriends()
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to add friend'
      toast.error(msg)
    } finally {
      setConnectingEmail(null)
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
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
          <Users className="h-6 w-6 text-purple-400" /> Friends & Contacts
        </h1>
        <p className="text-xs text-zinc-400 mt-1">
          Connect with friends to easily split restaurant bills, trips, and shared expenses.
        </p>
      </div>

      {/* Search Bar */}
      <div className="p-6 rounded-2xl border border-zinc-800 bg-zinc-900/60 backdrop-blur-sm space-y-4">
        <h2 className="text-sm font-bold text-white flex items-center gap-2">
          <Search className="h-4 w-4 text-purple-400" /> Discover Friends
        </h2>

        <div className="relative">
          <input
            type="text"
            placeholder="Search users by name, email, or phone number..."
            value={query}
            onChange={handleSearch}
            className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-xs text-white focus:border-purple-500 focus:outline-none pl-10"
          />
          <Search className="h-4 w-4 text-zinc-500 absolute left-3.5 top-3.5" />
        </div>

        {searchResults.length > 0 && (
          <div className="space-y-2 border-t border-zinc-800 pt-3">
            {searchResults.map((u) => (
              <div
                key={u.id}
                className="p-3 rounded-xl border border-zinc-800 bg-zinc-950 flex items-center justify-between"
              >
                <div>
                  <p className="text-xs font-bold text-white">{u.name}</p>
                  <p className="text-[10px] text-zinc-400">{u.email}</p>
                </div>
                <button
                  onClick={() => handleAddFriend(u.email)}
                  disabled={connectingEmail === u.email}
                  className="px-3 py-1.5 rounded-lg bg-purple-600 text-white text-xs font-semibold hover:bg-purple-500 disabled:opacity-50 transition-all flex items-center gap-1 cursor-pointer"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  {connectingEmail === u.email ? 'Connecting...' : 'Add Friend'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Connected Friends Grid */}
      <div className="p-6 rounded-2xl border border-zinc-800 bg-zinc-900/60 backdrop-blur-sm space-y-4">
        <h2 className="text-sm font-bold text-white">Your Friends ({friends.length})</h2>

        {friends.length === 0 ? (
          <p className="text-xs text-zinc-500 italic">No friends connected yet. Use the search bar above to add friends.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {friends.map((f) => (
              <div
                key={f.id}
                className="p-4 rounded-xl border border-zinc-800 bg-zinc-950 flex items-center gap-3"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-500/10 text-purple-400 font-bold text-sm border border-purple-500/20">
                  {f.friend_name?.charAt(0).toUpperCase()}
                </div>
                <div className="truncate">
                  <h3 className="text-xs font-bold text-white">{f.friend_name}</h3>
                  <p className="text-[10px] text-zinc-400 truncate">{f.friend_email}</p>
                  <span className="text-[10px] font-mono text-purple-400 block">Wallet ID: WLT-{f.wallet_id}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default FriendsPage
