import React, { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import { Sun, Moon, Bell, Menu, User, Compass } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import axiosClient from '../../api/axiosClient'

const Navbar = ({ onMobileMenuToggle, onStartTour }) => {
  const { user } = useAuth()
  const { isDark, toggleTheme } = useTheme()
  const navigate = useNavigate()

  // Unread notifications count
  const { data: notificationsData } = useQuery({
    queryKey: ['notifications-unread-count'],
    queryFn: async () => {
      const res = await axiosClient.get('/notifications?limit=20')
      return res.data.data
    },
    refetchInterval: 15000,
  })

  const unreadCount = notificationsData ? notificationsData.filter((n) => !n.is_read).length : 0

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-zinc-800 bg-zinc-950/80 px-4 backdrop-blur-md lg:px-8">
      <div className="flex items-center gap-3">
        <button
          onClick={onMobileMenuToggle}
          className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-800 hover:text-white lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2">
          <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">System Healthy</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Replay Demo Walkthrough */}
        {onStartTour && (
          <button
            onClick={onStartTour}
            title="Start Guided Demo Tour"
            className="flex items-center gap-1.5 rounded-xl border border-pink-500/30 bg-pink-500/10 px-3 py-2 text-xs font-semibold text-pink-300 hover:bg-pink-500/20 hover:text-white transition-all cursor-pointer"
          >
            <Compass className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Demo Tour</span>
          </button>
        )}

        {/* Dark / Light Toggle */}
        <button
          onClick={toggleTheme}
          title="Toggle Theme"
          className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-2.5 text-zinc-400 hover:border-pink-500/40 hover:text-pink-400 transition-all"
        >
          {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        {/* Notifications Icon with Badge */}
        <Link
          to="/notifications"
          className="relative rounded-xl border border-zinc-800 bg-zinc-900/60 p-2.5 text-zinc-400 hover:border-pink-500/40 hover:text-pink-400 transition-all"
        >
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-pink-500 text-[10px] font-bold text-white shadow-lg shadow-pink-500/50 animate-bounce">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </Link>

        {/* User Pill */}
        <div
          onClick={() => navigate('/profile')}
          className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-zinc-800 bg-zinc-900/70 p-1.5 pr-3 hover:border-zinc-700 transition-colors"
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-lg gradient-bg text-xs font-bold text-white shadow-md">
            {user?.name ? user.name.charAt(0).toUpperCase() : <User className="h-4 w-4" />}
          </div>
          <span className="hidden text-xs font-medium text-zinc-200 sm:inline-block">{user?.name}</span>
        </div>
      </div>
    </header>
  )
}

export default Navbar
