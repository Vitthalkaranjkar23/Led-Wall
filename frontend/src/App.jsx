import React, { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import { ProtectedRoute, PublicRoute } from './routes/Guards'
import Layout from './components/layout/Layout'
import Spinner from './components/ui/Spinner'

// Lazy Load Pages
const LandingPage = lazy(() => import('./pages/LandingPage'))
const LoginPage = lazy(() => import('./pages/LoginPage'))
const SignupPage = lazy(() => import('./pages/SignupPage'))
const DashboardPage = lazy(() => import('./pages/DashboardPage'))
const WalletPage = lazy(() => import('./pages/WalletPage'))
const SendMoneyPage = lazy(() => import('./pages/SendMoneyPage'))
const SplitExpensePage = lazy(() => import('./pages/SplitExpensePage'))
const ReimbursementsPage = lazy(() => import('./pages/ReimbursementsPage'))
const AnalyticsPage = lazy(() => import('./pages/AnalyticsPage'))
const BeneficiariesPage = lazy(() => import('./pages/BeneficiariesPage'))
const FriendsPage = lazy(() => import('./pages/FriendsPage'))
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage'))
const TransactionsPage = lazy(() => import('./pages/TransactionsPage'))
const NotificationsPage = lazy(() => import('./pages/NotificationsPage'))
const ProfilePage = lazy(() => import('./pages/ProfilePage'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 1000 * 30, // 30 seconds
    },
  },
})

const PageLoader = () => (
  <div className="flex h-64 w-full items-center justify-center">
    <Spinner size="lg" />
  </div>
)

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <BrowserRouter>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                {/* Public Landing & Auth Routes */}
                <Route path="/" element={<LandingPage />} />
                <Route element={<PublicRoute />}>
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/signup" element={<SignupPage />} />
                </Route>

                {/* Protected Application Routes */}
                <Route element={<ProtectedRoute />}>
                  <Route element={<Layout />}>
                    <Route path="/dashboard" element={<DashboardPage />} />
                    <Route path="/wallet" element={<WalletPage />} />
                    <Route path="/send-money" element={<SendMoneyPage />} />
                    <Route path="/split-expense" element={<SplitExpensePage />} />
                    <Route path="/reimbursements" element={<ReimbursementsPage />} />
                    <Route path="/analytics" element={<AnalyticsPage />} />
                    <Route path="/beneficiaries" element={<BeneficiariesPage />} />
                    <Route path="/friends" element={<FriendsPage />} />
                    <Route path="/admin" element={<AdminDashboardPage />} />
                    <Route path="/transactions" element={<TransactionsPage />} />
                    <Route path="/notifications" element={<NotificationsPage />} />
                    <Route path="/profile" element={<ProfilePage />} />
                  </Route>
                </Route>

                {/* 404 Route */}
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  )
}

export default App
