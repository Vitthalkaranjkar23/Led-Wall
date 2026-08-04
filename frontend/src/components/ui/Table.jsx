import React from 'react'

const Table = ({ columns, data, loading = false, emptyMessage = 'No transactions found.' }) => {
  if (loading) {
    return (
      <div className="p-8 text-center text-zinc-500">
        <div className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-pink-500 border-t-transparent mb-2" />
        <p className="text-xs">Loading records...</p>
      </div>
    )
  }

  if (!data || data.length === 0) {
    return (
      <div className="p-12 text-center text-zinc-500">
        <p className="text-sm font-medium">{emptyMessage}</p>
      </div>
    )
  }

  return (
    <div className="w-full overflow-hidden">
      {/* Desktop Table View */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left text-sm text-zinc-300">
          <thead className="bg-zinc-900/70 text-xs uppercase text-zinc-400 border-b border-zinc-800">
            <tr>
              {columns.map((col, idx) => (
                <th key={idx} className={`px-4 py-3 font-semibold ${col.className || ''}`}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/60">
            {data.map((row, rowIdx) => (
              <tr key={rowIdx} className="hover:bg-zinc-800/30 transition-colors">
                {columns.map((col, colIdx) => (
                  <td key={colIdx} className={`px-4 py-3.5 ${col.cellClassName || ''}`}>
                    {col.cell ? col.cell(row) : row[col.accessorKey]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Card List View */}
      <div className="block md:hidden space-y-3 p-2">
        {data.map((row, rowIdx) => (
          <div key={rowIdx} className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 space-y-2">
            {columns.map((col, colIdx) => (
              <div key={colIdx} className="flex justify-between items-center text-xs">
                <span className="font-semibold text-zinc-400 uppercase">{col.header}</span>
                <span className="text-zinc-200">{col.cell ? col.cell(row) : row[col.accessorKey]}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

export default Table
