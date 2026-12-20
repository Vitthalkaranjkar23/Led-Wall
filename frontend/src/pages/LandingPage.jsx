import React from 'react'
import { Link } from 'react-router-dom'
import { Zap, ShieldCheck, Cpu, ArrowRight, Layers, BarChart3, Database, Lock, Send, Clock } from 'lucide-react'

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col font-sans">
      {/* Header / Top Navigation */}
      <header className="border-b border-zinc-800/80 bg-zinc-950/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-purple-500/25">
              <Zap className="h-5 w-5 text-white" />
            </div>
            <span className="text-lg font-extrabold tracking-tight">NEXUS WALLET</span>
          </div>

          <div className="flex items-center gap-4">
            <Link
              to="/login"
              className="px-5 py-2.5 rounded-xl border border-zinc-700 bg-zinc-900 text-sm font-semibold hover:bg-zinc-800 transition-all"
            >
              Sign In
            </Link>
            <Link
              to="/signup"
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-sm font-semibold text-white shadow-lg shadow-purple-500/25 hover:opacity-95 transition-all"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-20 pb-16 px-6 max-w-6xl mx-auto text-center flex-1">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 text-indigo-400 text-xs font-semibold mb-8">
          <ShieldCheck className="h-4 w-4" />
          Production-Grade ACID Ledger & Real-Time Event Architecture
        </div>

        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight text-white mb-6">
          High-Throughput <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400">Digital Wallet & Expense Engine</span>
        </h1>

        <p className="text-zinc-400 text-lg md:text-xl max-w-3xl mx-auto mb-10 leading-relaxed">
          Simulate transactions with PostgreSQL row-level locking, double-entry ledger bookkeeping, split expenses, real-time reimbursements, Redis caching, Kafka event streaming, and Prometheus observability.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 mb-6">
          <Link
            to="/signup"
            className="px-8 py-4 rounded-xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white font-bold text-base shadow-xl shadow-purple-500/25 hover:scale-105 transition-all flex items-center gap-2"
          >
            Open Demo Wallet <ArrowRight className="h-5 w-5" />
          </Link>
          <a
            href="http://localhost:5000/api-docs"
            target="_blank"
            rel="noreferrer"
            className="px-8 py-4 rounded-xl border border-zinc-700 bg-zinc-900 text-zinc-300 font-semibold text-base hover:bg-zinc-800 transition-all"
          >
            Swagger API Docs
          </a>
        </div>

        <div className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-300 text-xs sm:text-sm font-medium mb-14 max-w-2xl mx-auto">
          <Clock className="h-4 w-4 shrink-0 text-amber-400" />
          <span>
            Note: The backend is hosted on Render and may take around 30–50 seconds to activate on the first request.
          </span>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left max-w-5xl mx-auto">
          <div className="p-6 rounded-2xl border border-zinc-800 bg-zinc-900/50 backdrop-blur-sm hover:border-indigo-500/50 transition-all">
            <div className="h-12 w-12 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center mb-4">
              <Database className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">ACID Ledger Engine</h3>
            <p className="text-zinc-400 text-sm">
              PostgreSQL source-of-truth with row locking (`SELECT FOR UPDATE`), immutable double-entry DEBIT/CREDIT ledger entries, and zero race conditions.
            </p>
          </div>

          <div className="p-6 rounded-2xl border border-zinc-800 bg-zinc-900/50 backdrop-blur-sm hover:border-purple-500/50 transition-all">
            <div className="h-12 w-12 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center mb-4">
              <Layers className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Bill Splitting & Reimbursements</h3>
            <p className="text-zinc-400 text-sm">
              Split group expenses with friends. Friends settle via wallet-to-wallet transfer directly inside the app, automatically adjusting spending analytics.
            </p>
          </div>

          <div className="p-6 rounded-2xl border border-zinc-800 bg-zinc-900/50 backdrop-blur-sm hover:border-pink-500/50 transition-all">
            <div className="h-12 w-12 rounded-xl bg-pink-500/10 text-pink-400 flex items-center justify-center mb-4">
              <BarChart3 className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Prometheus & Grafana Observability</h3>
            <p className="text-zinc-400 text-sm">
              Production observability with p50/p95/p99 request latency histograms, database connection pool metrics, Redis cache hit ratios, and Kafka lag.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-800/80 py-8 px-6 text-center text-xs text-zinc-500">
        <p>Built with Node.js, Express, PostgreSQL, Redis, Kafka, React 19, Docker & Kubernetes. Simulated money mode active.</p>
      </footer>
    </div>
  )
}

export default LandingPage
