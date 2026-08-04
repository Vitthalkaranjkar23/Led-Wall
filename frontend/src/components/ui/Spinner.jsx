import React from 'react'

const sizeClasses = {
  sm: 'h-4 w-4 border-2',
  md: 'h-6 w-6 border-2',
  lg: 'h-10 w-10 border-3',
}

const Spinner = ({ size = 'md', className = '' }) => {
  return (
    <div
      className={`inline-block animate-spin rounded-full border-solid border-current border-t-transparent text-pink-500 ${sizeClasses[size]} ${className}`}
      role="status"
    >
      <span className="sr-only">Loading...</span>
    </div>
  )
}

export default Spinner
