import { apiClient } from '@/shared/api'
import type { PageResponse } from '@/shared/api'
import { env } from '@/shared/config'
import { toNotificationDto } from '../lib/toNotificationDto'
import type { NotificationDto, NotificationResponse } from '../model/types'

const root = { baseURL: env.apiRootUrl }

export async function getNotifications(params: { unreadOnly?: boolean; page?: number; size?: number } = {}): Promise<PageResponse<NotificationDto>> {
  const { unreadOnly = false, page = 0, size = 20 } = params
  const { data } = await apiClient.get<PageResponse<NotificationResponse>>('/notifications', {
    ...root,
    params: { unreadOnly, page, size },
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
