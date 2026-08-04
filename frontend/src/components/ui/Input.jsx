import React, { forwardRef } from 'react'

const Input = forwardRef(
  ({ label, error, helperText, icon: Icon, rightElement, className = '', type = 'text', ...props }, ref) => {
    return (
      <div className="w-full space-y-1.5">
        {label && <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400">{label}</label>}
        <div className="relative flex items-center">
          {Icon && <Icon className="absolute left-3.5 h-4 w-4 text-zinc-400 pointer-events-none" />}
          <input
            ref={ref}
            type={type}
            className={`w-full glass-input px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 transition-all duration-200 ${
              Icon ? 'pl-10' : ''
            } ${rightElement ? 'pr-10' : ''} ${error ? 'border-red-500/70 focus:border-red-500 focus:ring-red-500/20' : ''} ${className}`}
            {...props}
          />
          {rightElement && <div className="absolute right-3.5 flex items-center">{rightElement}</div>}
        </div>
        {error && <p className="text-xs text-red-400">{error}</p>}
        {helperText && !error && <p className="text-xs text-zinc-500">{helperText}</p>}
      </div>
    )
  }
)

Input.displayName = 'Input'

export default Input
