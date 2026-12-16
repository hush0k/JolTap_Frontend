import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { NotificationGroup } from '../model/types'
import { getCounts, getNotifications, getUnreadCount, markAllRead, markRead } from './notificationsApi'

export const notificationKeys = {
  all: ['notification'] as const,
  list: (unreadOnly: boolean, size: number, groups: readonly string[]) => [...notificationKeys.all, 'list', unreadOnly, size, [...groups].sort()] as const,
  counts: () => [...notificationKeys.all, 'counts'] as const,
  unread: () => [...notificationKeys.all, 'unread-count'] as const,
}

// Polled: the SSE stream endpoint is not used yet
const POLL_MS = 30_000

export function useNotifications(unreadOnly = false, size = 20, groups: readonly NotificationGroup[] = []) {
  return useQuery({
    queryKey: notificationKeys.list(unreadOnly, size, groups),
    queryFn: () => getNotifications({ unreadOnly, size, groups }),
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

export function useNotificationCounts() {
  return useQuery({ queryKey: notificationKeys.counts(), queryFn: getCounts, refetchInterval: POLL_MS })
}
