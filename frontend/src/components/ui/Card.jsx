import React from 'react'

const Card = ({ children, className = '', hover = true, title, subtitle, action }) => {
  return (
    <div className={`glass-card p-6 ${hover ? 'glass-card-hover' : ''} ${className}`}>
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between">
          <div>
            {title && <h3 className="text-lg font-semibold text-zinc-100">{title}</h3>}
            {subtitle && <p className="text-xs text-zinc-400 mt-0.5">{subtitle}</p>}
          </div>
          {action && <div>{action}</div>}
        </div>
      )}
      {children}
    </div>
  )
}

export default Card
