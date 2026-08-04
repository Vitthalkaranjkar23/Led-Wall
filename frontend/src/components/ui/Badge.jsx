import React from 'react'

const badgeVariants = {
  active: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  frozen: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
  deposit: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  withdrawal: 'bg-red-500/15 text-red-400 border-red-500/30',
  transfer_debit: 'bg-purple-500/15 text-purple-400 border-purple-500/30',
  transfer_credit: 'bg-fuchsia-500/15 text-fuchsia-400 border-fuchsia-500/30',
  pending: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  completed: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  failed: 'bg-red-500/15 text-red-400 border-red-500/30',
  neutral: 'bg-zinc-800 text-zinc-300 border-zinc-700',
}

const Badge = ({ children, variant = 'neutral', className = '' }) => {
  const normalizedVariant = badgeVariants[variant?.toLowerCase()] || badgeVariants.neutral
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-wide transition-colors ${normalizedVariant} ${className}`}
    >
      {children}
    </span>
  )
}

export default Badge
