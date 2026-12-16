import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Avatar } from '@/shared/ui/Avatar'
import { formatAgo } from '../lib/formatAgo'
import type { NotificationDto } from '../model/types'

export type NotificationItemProps = {
  item: NotificationDto
  // Reply / accept / follow-back buttons supplied by features
  actions?: ReactNode
  onOpen?: () => void
}

export function NotificationItem({ item, actions, onOpen }: NotificationItemProps) {
  const { t, i18n } = useTranslation('notification')
  const name = item.actor?.name ?? ''
  const highlight = item.type === 'ACHIEVEMENT'

  return (
    <div className={`flex gap-3 rounded-md px-3 py-2.5 ${highlight ? 'bg-mustard-100' : item.read ? '' : 'bg-surface-soft'}`}>
      <Avatar src={item.actor?.avatarUrl ?? undefined} alt={name || t('notification.system')} size={40} />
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
