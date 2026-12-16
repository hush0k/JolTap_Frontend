import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Heart, MessageCircle, Trophy, UserRound, Users, type LucideIcon } from 'lucide-react'
import { Avatar } from '@/shared/ui/Avatar'
import { formatAgo } from '../lib/formatAgo'
import type { NotificationDto, NotificationType } from '../model/types'

// Small badge on the avatar that tells the kind of event; the icon is decorative, the text says it too
const kinds: Record<NotificationType, { Icon: LucideIcon; color: string }> = {
  FOLLOW: { Icon: UserRound, color: 'bg-primary text-on-primary' },
  POST_LIKE: { Icon: Heart, color: 'bg-burgundy-500 text-on-primary' },
  COMMENT_LIKE: { Icon: Heart, color: 'bg-burgundy-500 text-on-primary' },
  COMMENT: { Icon: MessageCircle, color: 'bg-indigo-800 text-on-primary' },
  REPLY: { Icon: MessageCircle, color: 'bg-indigo-800 text-on-primary' },
  JOIN_REQUEST: { Icon: Users, color: 'bg-primary text-on-primary' },
  JOIN_ACCEPTED: { Icon: Users, color: 'bg-success text-on-primary' },
  JOIN_REJECTED: { Icon: Users, color: 'bg-danger text-on-primary' },
  ACHIEVEMENT: { Icon: Trophy, color: 'bg-mustard-400 text-ink' },
  RANK_UP: { Icon: Trophy, color: 'bg-mustard-400 text-ink' },
}

export type NotificationItemProps = {
  item: NotificationDto
  // Reply / accept / follow-back buttons supplied by features
  actions?: ReactNode
  onOpen?: () => void
}

export function NotificationItem({ item, actions, onOpen }: NotificationItemProps) {
  const { t, i18n } = useTranslation('notification')
  const name = item.actor?.name ?? ''
  const highlight = item.type === 'ACHIEVEMENT' || item.type === 'RANK_UP'
  const kind = kinds[item.type]

  return (
    <div className={`flex gap-3 rounded-md px-3 py-2.5 ${highlight ? 'bg-mustard-100' : item.read ? '' : 'bg-surface-soft'}`}>
      {item.actor ? (
        <span className="relative shrink-0 self-start">
          <Avatar src={item.actor.avatarUrl ?? undefined} alt={name} size={40} />
          <span aria-hidden className={`absolute -bottom-0.5 -right-0.5 flex size-5 items-center justify-center rounded-pill ring-2 ring-card ${kind.color}`}>
            <kind.Icon size={12} />
          </span>
        </span>
      ) : (
        <span aria-hidden className={`flex size-10 shrink-0 items-center justify-center rounded-md ${kind.color}`}>
          <kind.Icon size={20} />
        </span>
      )}
      <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5">
        <button type="button" onClick={onOpen} className="w-full rounded-md text-left text-body-sm text-ink">
          <span className="font-semibold">{name}</span> {t(`notification.text.${item.type}`)}
          {item.preview && <span className="mt-0.5 block truncate text-ink-muted">«{item.preview}»</span>}
        </button>
        {actions}
      </div>
      <span className="flex shrink-0 items-start gap-1.5 text-counter text-ink-muted">
        {!item.read && <span aria-label={t('notification.unread')} className="mt-1.5 size-2 rounded-pill bg-primary" />}
        <time dateTime={item.createdAt}>{formatAgo(item.createdAt, i18n.language)}</time>
      </span>
    </div>
  )
}
