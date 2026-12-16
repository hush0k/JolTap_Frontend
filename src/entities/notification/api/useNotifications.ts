import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getNotifications, getUnreadCount, markAllRead, markRead } from './notificationsApi'

export const notificationKeys = {
  all: ['notification'] as const,
  list: (unreadOnly: boolean, size: number) => [...notificationKeys.all, 'list', unreadOnly, size] as const,
  unread: () => [...notificationKeys.all, 'unread-count'] as const,
}

// Polled: the SSE stream endpoint is not used yet
const POLL_MS = 30_000

export function useNotifications(unreadOnly = false, size = 20) {
  return useQuery({
    queryKey: notificationKeys.list(unreadOnly, size),
    queryFn: () => getNotifications({ unreadOnly, size }),
    refetchInterval: POLL_MS,
  })
}

export function useUnreadCount() {
  return useQuery({ queryKey: notificationKeys.unread(), queryFn: getUnreadCount, refetchInterval: POLL_MS })
}

export function useMarkRead() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: markRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: notificationKeys.all }),
  })
}

export function useMarkAllRead() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: markAllRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: notificationKeys.all }),
  })
}
