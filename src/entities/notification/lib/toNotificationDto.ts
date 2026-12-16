import type { NotificationDto, NotificationResponse } from '../model/types'

export function toNotificationDto(item: NotificationResponse): NotificationDto {
  const user = item.actor
  const name = user ? [user.firstName, user.lastName].filter(Boolean).join(' ').trim() || user.nickname : ''
  return {
    id: item.id,
    type: item.type,
    actor: user ? { id: user.id, name, avatarUrl: user.avatar } : null,
    targetType: item.targetType,
    targetId: item.targetId,
    refId: item.refId,
    preview: item.preview,
    requestStatus: item.requestStatus === 'PENDING' || item.requestStatus === 'ACCEPTED' || item.requestStatus === 'REJECTED' ? item.requestStatus : null,
    read: item.read,
    createdAt: item.createdAt,
  }
}

