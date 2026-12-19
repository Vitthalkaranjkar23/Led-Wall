import React, { useState, useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Toaster } from 'react-hot-toast'
import Navbar from './Navbar'
import Sidebar from './Sidebar'
import DemoTour from '../ui/DemoTour'

const TOUR_STORAGE_KEY = 'nexus_demo_tour_seen_v1'

const Layout = () => {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [tourOpen, setTourOpen] = useState(false)
  const [tourStep, setTourStep] = useState(0)
  const location = useLocation()

  useEffect(() => {
    const seen = localStorage.getItem(TOUR_STORAGE_KEY)
    if (!seen) {
      setTourOpen(true)
    }
  }, [])

  const handleStartTour = () => {
    setTourStep(0)
    setTourOpen(true)
  }

  const handleCloseTour = (markSeen = true) => {
    setTourOpen(false)
    if (markSeen) {
      localStorage.setItem(TOUR_STORAGE_KEY, 'true')
    }
  }

  return (
    <div className="flex min-h-screen bg-zinc-950 text-zinc-100 selection:bg-pink-500 selection:text-white">
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#18181b',
            color: '#f4f4f5',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '0.75rem',
            boxShadow: '0 10px 30px -10px rgba(0, 0, 0, 0.5)',
          },
          success: {
            iconTheme: {
              primary: '#10b981',
              secondary: '#ffffff',
            },
          },
          error: {
            iconTheme: {
              primary: '#ef4444',
              secondary: '#ffffff',
            },
          },
        }}
      />

      {/* Sidebar */}
      <Sidebar isMobileOpen={mobileOpen} onMobileClose={() => setMobileOpen(false)} />

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col overflow-x-hidden">
        <Navbar
          onMobileMenuToggle={() => setMobileOpen((prev) => !prev)}
          onStartTour={handleStartTour}
        />

        <main className="flex-1 p-4 md:p-6 lg:p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="mx-auto max-w-7xl"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <DemoTour
        isOpen={tourOpen}
        stepIndex={tourStep}
        setStepIndex={setTourStep}
        onClose={handleCloseTour}
      />
    </div>
  )
}

export default Layout
