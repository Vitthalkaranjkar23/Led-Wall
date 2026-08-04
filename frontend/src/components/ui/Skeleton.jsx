import React from 'react'

export const Skeleton = ({ className = '' }) => {
  return <div className={`animate-pulse rounded-xl bg-zinc-800/60 ${className}`} />
}

export const CardSkeleton = () => (
  <div className="glass-card p-6 space-y-4">
    <div className="flex justify-between items-center">
      <Skeleton className="h-4 w-28" />
      <Skeleton className="h-6 w-6 rounded-full" />
    </div>
    <Skeleton className="h-9 w-40" />
    <Skeleton className="h-3 w-32" />
  </div>
)

export const TableSkeleton = ({ rows = 5 }) => (
  <div className="glass-card p-4 space-y-3">
    <div className="flex justify-between pb-2 border-b border-zinc-800">
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-4 w-24" />
    </div>
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="flex justify-between items-center py-2">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-5 w-20" />
        <Skeleton className="h-5 w-28" />
      </div>
    ))}
  </div>
)

export default Skeleton
