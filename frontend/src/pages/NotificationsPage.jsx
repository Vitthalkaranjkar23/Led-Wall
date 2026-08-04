import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import axiosClient from '../api/axiosClient'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import { Bell, CheckCheck, Check, Info } from 'lucide-react'
import toast from 'react-hot-toast'

const NotificationsPage = () => {
  const queryClient = useQueryClient()
  const [page, setPage] = useState(1)

  const { data, isLoading } = useQuery({
    queryKey: ['notifications-page', page],
    queryFn: async () => {
      const res = await axiosClient.get(`/notifications?page=${page}&limit=15`)
      return res.data
    },
  })

  const markReadMutation = useMutation({
    mutationFn: async (id) => {
      const res = await axiosClient.patch(`/notifications/${id}/read`)
      return res.data
    },
    onSuccess: () => {
      toast.success('Notification marked as read')
      queryClient.invalidateQueries({ queryKey: ['notifications-page'] })
      queryClient.invalidateQueries({ queryKey: ['notifications-unread-count'] })
    },
  })

  const markAllReadMutation = useMutation({
    mutationFn: async () => {
      const res = await axiosClient.patch('/notifications/read-all')
      return res.data
    },
    onSuccess: () => {
      toast.success('All notifications marked as read')
      queryClient.invalidateQueries({ queryKey: ['notifications-page'] })
      queryClient.invalidateQueries({ queryKey: ['notifications-unread-count'] })
    },
  })

  const notifications = data?.data || []
  const meta = data?.meta || { total: 0, totalPages: 1 }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">Notification Center</h1>
          <p className="text-sm text-zinc-400">System alerts and financial transaction updates</p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          icon={CheckCheck}
          onClick={() => markAllReadMutation.mutate()}
          loading={markAllReadMutation.isPending}
          disabled={notifications.length === 0}
        >
          Mark All as Read
        </Button>
      </div>

      <Card hover={false} className="divide-y divide-zinc-800/80">
        {isLoading ? (
          <div className="p-8 text-center text-zinc-500">Loading notifications...</div>
        ) : notifications.length === 0 ? (
          <div className="p-12 text-center text-zinc-500">
            <Bell className="h-8 w-8 mx-auto mb-2 text-zinc-600" />
            <p className="text-sm">No notifications found.</p>
          </div>
        ) : (
          notifications.map((n) => (
            <div key={n.id} className={`flex items-start justify-between p-4 transition-colors ${n.is_read ? 'opacity-70' : 'bg-pink-500/5'}`}>
              <div className="flex items-start gap-3">
                <div className={`mt-1 rounded-full p-2 ${n.is_read ? 'bg-zinc-800 text-zinc-400' : 'bg-pink-500/20 text-pink-400'}`}>
                  <Bell className="h-4 w-4" />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-semibold text-white">{n.title}</h4>
                    {!n.is_read && <span className="h-2 w-2 rounded-full bg-pink-500 animate-pulse" />}
                  </div>
                  <p className="text-xs text-zinc-300">{n.message}</p>
                  <span className="text-[10px] text-zinc-500 block pt-1">{new Date(n.created_at).toLocaleString()}</span>
                </div>
              </div>

              {!n.is_read && (
                <Button
                  variant="ghost"
                  size="sm"
                  title="Mark as read"
                  onClick={() => markReadMutation.mutate(n.id)}
                  loading={markReadMutation.isPending}
                >
                  <Check className="h-4 w-4 text-zinc-400 hover:text-emerald-400" />
                </Button>
              )}
            </div>
          ))
        )}
      </Card>

      {/* Pagination */}
      {meta.totalPages > 1 && (
        <div className="flex justify-between items-center pt-2 text-xs text-zinc-400">
          <span>Page {meta.page} of {meta.totalPages}</span>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>
              Prev
            </Button>
            <Button variant="secondary" size="sm" disabled={page >= meta.totalPages} onClick={() => setPage(page + 1)}>
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

export default NotificationsPage
