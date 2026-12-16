import type { UserBriefDto } from '@/shared/api'

export const NOTIFICATION_TYPES = [
  'FOLLOW', 'POST_LIKE', 'COMMENT_LIKE', 'COMMENT', 'REPLY',
  'JOIN_REQUEST', 'JOIN_ACCEPTED', 'JOIN_REJECTED', 'ACHIEVEMENT', 'RANK_UP',
] as const
export type NotificationType = (typeof NOTIFICATION_TYPES)[number]
export type NotificationTarget = 'USER' | 'POST' | 'ROUTE' | 'TRIP' | 'ACHIEVEMENT'

// Filter groups of the notifications page
export const NOTIFICATION_GROUPS = ['FOLLOWS', 'LIKES', 'COMMENTS', 'COMPANIONS', 'ACHIEVEMENTS'] as const
export type NotificationGroup = (typeof NOTIFICATION_GROUPS)[number]

// NotificationResponseDto from OpenAPI
export type NotificationResponse = {
  id: string
  type: NotificationType
  actor: UserBriefDto | null
  targetType: NotificationTarget
  targetId: string
  refId: string | null
  preview: string | null
  // Decision on a JOIN_REQUEST: PENDING, ACCEPTED or REJECTED
  requestStatus: string | null
  read: boolean
  createdAt: string
}

export type NotificationDto = {
  id: string
  type: NotificationType
  actor: { id: string; name: string; avatarUrl: string | null } | null
  targetType: NotificationTarget
  targetId: string
  // For JOIN_REQUEST this is the join request id
  refId: string | null
  preview: string | null
  requestStatus: 'PENDING' | 'ACCEPTED' | 'REJECTED' | null
  read: boolean
  createdAt: string
}

export type NotificationCounts = {
  total: number
  unread: number
  groups: Record<NotificationGroup, { total: number; unread: number }>
}
