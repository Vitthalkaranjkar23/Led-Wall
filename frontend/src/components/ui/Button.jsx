import React from 'react'
import Spinner from './Spinner'

const variantStyles = {
  gradient: 'gradient-btn text-white shadow-lg shadow-pink-500/20 hover:shadow-pink-500/35',
  primary: 'bg-pink-600 hover:bg-pink-500 text-white shadow-md shadow-pink-600/20',
  secondary: 'bg-zinc-800 hover:bg-zinc-700 text-zinc-100 border border-zinc-700/50',
  outline: 'bg-transparent border border-zinc-700 hover:border-pink-500/50 text-zinc-200 hover:bg-zinc-900/50',
  danger: 'bg-red-600 hover:bg-red-500 text-white shadow-md shadow-red-600/20',
  ghost: 'bg-transparent hover:bg-zinc-800/60 text-zinc-300 hover:text-white',
}

const sizeStyles = {
  sm: 'px-3 py-1.5 text-xs rounded-lg',
  md: 'px-4 py-2.5 text-sm rounded-xl font-medium',
  lg: 'px-6 py-3 text-base rounded-xl font-semibold',
}

const Button = ({
  children,
  variant = 'gradient',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  icon: Icon,
  type = 'button',
  ...props
}) => {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`relative inline-flex items-center justify-center transition-all duration-200 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
      {...props}
    >
      {loading ? (
        <span className="flex items-center gap-2">
          <Spinner size="sm" className="text-white" />
          <span>Processing...</span>
        </span>
      ) : (
        <span className="flex items-center gap-2">
          {Icon && <Icon className="h-4 w-4" />}
          {children}
        </span>
      )}
    </button>
  )
}

export default Button
