import type { NotificationDto, NotificationGroup, NotificationResponse, NotificationType } from '../model/types'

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
    read: item.read,
    createdAt: item.createdAt,
  }
}

const groups: Record<NotificationType, NotificationGroup> = {
  FOLLOW: 'follows',
  POST_LIKE: 'likes',
  COMMENT_LIKE: 'likes',
  COMMENT: 'comments',
  REPLY: 'comments',
  JOIN_REQUEST: 'companions',
  JOIN_ACCEPTED: 'companions',
  JOIN_REJECTED: 'companions',
  ACHIEVEMENT: 'achievements',
}

export const groupOf = (type: NotificationType): NotificationGroup => groups[type]
