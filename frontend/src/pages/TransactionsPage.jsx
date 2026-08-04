import React, { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import axiosClient from '../api/axiosClient'
import Card from '../components/ui/Card'
import Table from '../components/ui/Table'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import CopyButton from '../components/ui/CopyButton'
import Modal from '../components/ui/Modal'
import { Search, Filter, ChevronLeft, ChevronRight, ArrowUpDown, Eye } from 'lucide-react'

const TransactionsPage = () => {
  const [page, setPage] = useState(1)
  const [type, setType] = useState('')
  const [sortBy, setSortBy] = useState('created_at')
  const [sortOrder, setSortOrder] = useState('desc')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedTx, setSelectedTx] = useState(null)

  const limit = 10

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['transactions', page, type, sortBy, sortOrder],
    queryFn: async () => {
      let url = `/transactions?page=${page}&limit=${limit}&sort_by=${sortBy}&sort_order=${sortOrder}`
      if (type) url += `&type=${type}`
      const res = await axiosClient.get(url)
      return res.data
    },
  })

  const transactions = data?.data || []
  const meta = data?.meta || { total: 0, totalPages: 1 }

  // Filter client-side by search term if typed
  const filteredTransactions = transactions.filter((t) => {
    if (!searchTerm) return true
    const term = searchTerm.toLowerCase()
    return (
      (t.description && t.description.toLowerCase().includes(term)) ||
      (t.reference_id && t.reference_id.toLowerCase().includes(term)) ||
      (t.type && t.type.toLowerCase().includes(term))
    )
  })

  const columns = [
    {
      header: 'Reference ID',
      accessorKey: 'reference_id',
      cell: (row) => (
        <div className="flex items-center gap-1">
          <span className="font-mono text-xs text-zinc-300">{row.reference_id?.slice(0, 8)}...</span>
          <CopyButton text={row.reference_id} label="Reference ID copied!" />
        </div>
      ),
    },
    {
      header: 'Type',
      accessorKey: 'type',
      cell: (row) => <Badge variant={row.type}>{row.type.replace('_', ' ')}</Badge>,
    },
    {
      header: 'Amount',
      accessorKey: 'amount',
      cell: (row) => {
        const isPositive = row.type === 'DEPOSIT' || row.type === 'TRANSFER_CREDIT'
        return (
          <span className={`font-bold ${isPositive ? 'text-emerald-400' : 'text-zinc-200'}`}>
            {isPositive ? '+' : '-'}₹{Number(row.amount).toFixed(2)}
          </span>
        )
      },
    },
    {
      header: 'Balance After',
      accessorKey: 'balance_after',
      cell: (row) => <span className="text-zinc-400">₹{Number(row.balance_after).toFixed(2)}</span>,
    },
    {
      header: 'Description',
      accessorKey: 'description',
      cell: (row) => <span className="text-zinc-300 max-w-xs truncate block">{row.description || '—'}</span>,
    },
    {
      header: 'Date',
      accessorKey: 'created_at',
      cell: (row) => <span className="text-xs text-zinc-400">{new Date(row.created_at).toLocaleString()}</span>,
    },
    {
      header: 'Action',
      accessorKey: 'actions',
      cell: (row) => (
        <Button variant="ghost" size="sm" onClick={() => setSelectedTx(row)}>
          <Eye className="h-4 w-4" />
        </Button>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight">Transaction Ledger</h1>
        <p className="text-sm text-zinc-400">Complete immutable audit trail of your wallet movements</p>
      </div>

      <Card hover={false} className="space-y-4">
        {/* Filters and Search Bar */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="w-full md:w-72">
            <Input
              icon={Search}
              placeholder="Search reference or note..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Filter by Type */}
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-zinc-400" />
              <select
                value={type}
                onChange={(e) => {
                  setType(e.target.value)
                  setPage(1)
                }}
                className="glass-input px-3 py-2 text-xs text-zinc-200"
              >
                <option value="" className="bg-zinc-900">All Types</option>
                <option value="DEPOSIT" className="bg-zinc-900">Deposits</option>
                <option value="WITHDRAWAL" className="bg-zinc-900">Withdrawals</option>
                <option value="TRANSFER_DEBIT" className="bg-zinc-900">Transfer Out</option>
                <option value="TRANSFER_CREDIT" className="bg-zinc-900">Transfer In</option>
              </select>
            </div>

            {/* Sort Controls */}
            <button
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
              className="flex items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900/60 px-3 py-2 text-xs text-zinc-300 hover:border-pink-500/40"
            >
              <ArrowUpDown className="h-3.5 w-3.5" />
              <span>{sortOrder.toUpperCase()}</span>
            </button>
          </div>
        </div>

        {/* Transactions Table */}
        <Table columns={columns} data={filteredTransactions} loading={isLoading} />

        {/* Pagination Bar */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pt-4 border-t border-zinc-800">
          <span className="text-xs text-zinc-400">
            Showing page <span className="font-semibold text-white">{meta.page || 1}</span> of{' '}
            <span className="font-semibold text-white">{meta.totalPages || 1}</span> ({meta.total || 0} total records)
          </span>

          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              icon={ChevronLeft}
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Prev
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={page >= (meta.totalPages || 1)}
              onClick={() => setPage((p) => p + 1)}
            >
              Next <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
        </div>
      </Card>

      {/* Transaction Details Modal */}
      <Modal isOpen={!!selectedTx} onClose={() => setSelectedTx(null)} title="Transaction Details">
        {selectedTx && (
          <div className="space-y-4 text-xs">
            <div className="flex justify-between items-center border-b border-zinc-800 pb-3">
              <span className="text-zinc-400">Type</span>
              <Badge variant={selectedTx.type}>{selectedTx.type}</Badge>
            </div>
            <div className="flex justify-between items-center border-b border-zinc-800 pb-3">
              <span className="text-zinc-400">Amount</span>
              <span className="text-base font-bold text-white">₹{Number(selectedTx.amount).toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center border-b border-zinc-800 pb-3">
              <span className="text-zinc-400">Balance After</span>
              <span className="font-semibold text-zinc-200">₹{Number(selectedTx.balance_after).toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center border-b border-zinc-800 pb-3">
              <span className="text-zinc-400">Reference ID</span>
              <div className="flex items-center gap-1 font-mono text-zinc-300">
                <span>{selectedTx.reference_id}</span>
                <CopyButton text={selectedTx.reference_id} />
              </div>
            </div>
            <div className="flex justify-between items-center border-b border-zinc-800 pb-3">
              <span className="text-zinc-400">Description</span>
              <span className="text-zinc-200">{selectedTx.description || 'N/A'}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-zinc-400">Timestamp</span>
              <span className="text-zinc-300">{new Date(selectedTx.created_at).toLocaleString()}</span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default TransactionsPage
