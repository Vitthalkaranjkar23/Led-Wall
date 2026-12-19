import React from 'react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import {
  LayoutDashboard,
  Wallet,
  ReceiptText,
  Send,
  Split,
  HandCoins,
  PieChart,
  Users,
  UserCheck,
  Bell,
  User,
  ShieldCheck,
  LogOut,
  Zap,
} from 'lucide-react'

const navItems = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Wallet', path: '/wallet', icon: Wallet },
  { name: 'Send Money', path: '/send-money', icon: Send },
  { name: 'Split Expense', path: '/split-expense', icon: Split },
  { name: 'Reimbursements', path: '/reimbursements', icon: HandCoins },
  { name: 'Spending Analytics', path: '/analytics', icon: PieChart },
  { name: 'Transactions', path: '/transactions', icon: ReceiptText },
  { name: 'Beneficiaries', path: '/beneficiaries', icon: UserCheck },
  { name: 'Friends', path: '/friends', icon: Users },
  { name: 'Notifications', path: '/notifications', icon: Bell },
  { name: 'Profile', path: '/profile', icon: User },
]

const Sidebar = ({ isMobileOpen, onMobileClose }) => {
  const { logout, user } = useAuth()

  const itemsToRender = user?.role === 'ADMIN'
    ? [...navItems, { name: 'Admin Portal', path: '/admin', icon: ShieldCheck }]
    : navItems

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          onClick={onMobileClose}
          className="fixed inset-0 z-40 bg-black/80 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Sidebar Drawer */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 flex w-64 flex-col border-r border-zinc-800 bg-zinc-950 px-4 py-6 transition-transform duration-300 lg:static lg:translate-x-0 ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Logo */}
        <div className="flex items-center gap-3 px-3 pb-6 border-b border-zinc-800/80">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 shadow-lg shadow-pink-500/25">
            <Zap className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-base font-extrabold tracking-tight text-white">NEXUS WALLET</h1>
            <p className="text-[10px] font-semibold tracking-wider text-pink-400 uppercase">Fintech Engine</p>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="mt-4 flex-1 space-y-1 overflow-y-auto pr-1 custom-scrollbar">
          {itemsToRender.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onMobileClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/20 font-semibold'
                      : 'text-zinc-400 hover:bg-zinc-900 hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.name}</span>
              </NavLink>
            )
          })}
        </nav>

        {/* User Card & Logout */}
        <div className="pt-4 border-t border-zinc-800/80 space-y-3">
          <div className="flex items-center justify-between rounded-xl bg-zinc-900/60 p-3 border border-zinc-800/60">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-zinc-800 text-xs font-bold text-pink-400">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <div className="truncate">
                <p className="truncate text-xs font-semibold text-zinc-200">{user?.name}</p>
                <p className="truncate text-[10px] text-zinc-500">{user?.email}</p>
              </div>
            </div>
          </div>

          <button
            onClick={logout}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 py-2.5 text-xs font-semibold text-red-400 hover:bg-red-500/20 transition-all cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  )
}

export default Sidebar
