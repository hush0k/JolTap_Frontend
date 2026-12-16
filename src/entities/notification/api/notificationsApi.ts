import { apiClient } from '@/shared/api'
import type { PageResponse } from '@/shared/api'
import { env } from '@/shared/config'
import { toNotificationDto } from '../lib/toNotificationDto'
import type { NotificationCounts, NotificationDto, NotificationGroup, NotificationResponse } from '../model/types'

const root = { baseURL: env.apiRootUrl, paramsSerializer: { indexes: null } }

export async function getNotifications(params: { unreadOnly?: boolean; groups?: readonly NotificationGroup[]; page?: number; size?: number } = {}): Promise<PageResponse<NotificationDto>> {
  const { unreadOnly = false, groups = [], page = 0, size = 20 } = params
  const { data } = await apiClient.get<PageResponse<NotificationResponse>>('/notifications', {
    ...root,
    params: { unreadOnly, group: groups.length ? groups : undefined, page, size },
  })
  return { ...data, content: data.content.map(toNotificationDto) }
}

export async function getUnreadCount(): Promise<number> {
  const { data } = await apiClient.get<number | { count: number }>('/notifications/unread-count', root)
  return typeof data === 'number' ? data : data.count
}

export async function markRead(id: string): Promise<void> {
  await apiClient.post(`/notifications/${encodeURIComponent(id)}/read`, null, root)
}

export async function markAllRead(): Promise<void> {
  await apiClient.post('/notifications/read-all', null, root)
}

export async function getCounts(): Promise<NotificationCounts> {
  const { data } = await apiClient.get<NotificationCounts>('/notifications/counts', root)
  return data
}
