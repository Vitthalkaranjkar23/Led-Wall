import React from 'react'
import { Link } from 'react-router-dom'
import Button from '../components/ui/Button'
import { Home } from 'lucide-react'

const NotFoundPage = () => {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-950 px-4 text-center">
      <h1 className="text-8xl font-black text-pink-500 gradient-text">404</h1>
      <h2 className="mt-4 text-2xl font-bold text-white">Page Not Found</h2>
      <p className="mt-2 max-w-sm text-sm text-zinc-400">
        The page or endpoint you are looking for does not exist or has been moved.
      </p>
      <div className="mt-6">
        <Link to="/dashboard">
          <Button variant="gradient" icon={Home}>
            Return to Dashboard
          </Button>
        </Link>
      </div>
    </div>
  )
}

export default NotFoundPage
