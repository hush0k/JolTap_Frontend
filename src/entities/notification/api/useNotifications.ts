import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { tokenStorage, type PageResponse } from '@/shared/api'
import type { NotificationDto, NotificationGroup } from '../model/types'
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
    enabled: tokenStorage.hasSession(),
  })
}

export function useUnreadCount() {
  return useQuery({ queryKey: notificationKeys.unread(), queryFn: getUnreadCount, refetchInterval: POLL_MS, enabled: tokenStorage.hasSession() })
}

type NotificationSnapshot = ReturnType<QueryClient['getQueriesData']>

// Marks notifications as read in the cached lists and counters at once; returns the old cache to roll back to
function markReadInCache(queryClient: QueryClient, ids: ReadonlySet<string> | 'all'): NotificationSnapshot {
  const snapshot = queryClient.getQueriesData({ queryKey: notificationKeys.all })
  let marked = 0
  queryClient.setQueriesData<PageResponse<NotificationDto>>({ queryKey: [...notificationKeys.all, 'list'] }, (data) => {
    if (!data) return data
    return {
      ...data,
      content: data.content.map((item) => {
        if (item.read || (ids !== 'all' && !ids.has(item.id))) return item
        marked += 1
        return { ...item, read: true }
      }),
    }
  })
  queryClient.setQueryData<number>(notificationKeys.unread(), (count) =>
    count === undefined ? count : ids === 'all' ? 0 : Math.max(0, count - marked),
  )
  // Per-group counters are not guessed: they are refetched
  return snapshot
}

const restore = (queryClient: QueryClient, snapshot: NotificationSnapshot | undefined) =>
  snapshot?.forEach(([key, data]) => queryClient.setQueryData(key, data))

export function useMarkRead() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: markRead,
    onMutate: async (id: string) => {
      await queryClient.cancelQueries({ queryKey: notificationKeys.all })
      return { snapshot: markReadInCache(queryClient, new Set([id])) }
    },
    onError: (_error, _id, context) => restore(queryClient, context?.snapshot),
    onSettled: () => queryClient.invalidateQueries({ queryKey: notificationKeys.all }),
  })
}

// Marks the notifications the user has just looked at as read: one cache update and one refetch for the whole batch
export function useMarkViewed() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (ids: readonly string[]) => Promise.all(ids.map(markRead)).then(() => undefined),
    onMutate: async (ids: readonly string[]) => {
      await queryClient.cancelQueries({ queryKey: notificationKeys.all })
      return { snapshot: markReadInCache(queryClient, new Set(ids)) }
    },
    onError: (_error, _ids, context) => restore(queryClient, context?.snapshot),
    onSettled: () => queryClient.invalidateQueries({ queryKey: notificationKeys.all }),
  })
}

export function useMarkAllRead() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: markAllRead,
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: notificationKeys.all })
      return { snapshot: markReadInCache(queryClient, 'all') }
    },
    onError: (_error, _vars, context) => restore(queryClient, context?.snapshot),
    onSettled: () => queryClient.invalidateQueries({ queryKey: notificationKeys.all }),
  })
}

export function useNotificationCounts() {
  return useQuery({ queryKey: notificationKeys.counts(), queryFn: getCounts, refetchInterval: POLL_MS, enabled: tokenStorage.hasSession() })
}
