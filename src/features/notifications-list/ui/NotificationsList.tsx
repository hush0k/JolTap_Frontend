import { useEffect } from 'react'
import { useNavigate } from 'react-router'
import { useTranslation } from 'react-i18next'
import { BellOff } from 'lucide-react'
import {
  NotificationItem, groupByDay, useMarkRead, useMarkViewed, useNotifications,
  type NotificationDto, type NotificationGroup,
} from '@/entities/notification'
import { Button } from '@/shared/ui/Button'
import { EmptyState } from '@/shared/ui/EmptyState'
import { Skeleton } from '@/shared/ui/Skeleton'
import { NotificationActions } from './NotificationActions'

// Notifications on screen are marked as read after the user has had a moment to see them
const SEEN_DELAY_MS = 2000

export type NotificationsListProps = {
  unreadOnly?: boolean
  size?: number
  // The backend returns only these groups; empty or missing = all
  groups?: readonly NotificationGroup[]
  // Section headings by day (page) or one flat list (popover)
  sections?: boolean
  // Called after the user opened a notification (e.g. to close the popover)
  onNavigate?: () => void
}

function pathOf(item: NotificationDto): string {
  if (item.targetType === 'TRIP') return '/companions'
  if (item.targetType === 'ACHIEVEMENT') return '/profile'
  return item.actor ? `/users/${item.actor.id}` : '/'
}

export function NotificationsList({ unreadOnly = false, size = 20, groups, sections = false, onNavigate }: NotificationsListProps) {
  const { t } = useTranslation('notificationsList')
  const navigate = useNavigate()
  const query = useNotifications(unreadOnly, size, groups)
  const markRead = useMarkRead()
  const markViewed = useMarkViewed()

  const unreadIds = query.data?.content.filter((item) => !item.read).map((item) => item.id).join(',') ?? ''
  useEffect(() => {
    if (!unreadIds) return
    const timer = setTimeout(() => markViewed.mutate(unreadIds.split(',')), SEEN_DELAY_MS)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- mutate is stable enough; only the set of unread ids matters
  }, [unreadIds])

  if (query.isPending) return <Skeleton className="h-40 rounded-md" />
  if (query.isError) {
    return <EmptyState title={t('notificationsList.failed')} action={<Button fit="fit" onClick={() => void query.refetch()}>{t('notificationsList.retry')}</Button>} />
  }

  const items = query.data.content
  if (items.length === 0) {
    return (
      <EmptyState
        icon={BellOff}
        title={t('notificationsList.emptyTitle')}
        text={t('notificationsList.emptyText')}
        action={<Button fit="fit" variant="outline" onClick={() => { void navigate('/companions'); onNavigate?.() }}>{t('notificationsList.findCompanions')}</Button>}
      />
    )
  }

  const open = (item: NotificationDto) => {
    if (!item.read) markRead.mutate(item.id)
    void navigate(pathOf(item))
    onNavigate?.()
  }
  const row = (item: NotificationDto) => (
    <li key={item.id}>
      <NotificationItem
        item={item}
        onOpen={() => open(item)}
        actions={<NotificationActions item={item} onDone={() => { if (!item.read) markRead.mutate(item.id) }} />}
      />
    </li>
  )

  if (!sections) return <ul className="flex flex-col">{items.map(row)}</ul>
  return (
    <div className="flex flex-col gap-2">
      {groupByDay(items).map(({ bucket, items: part }) => (
        <section key={bucket} className="flex flex-col">
          <h3 className="px-3 py-2 text-counter font-semibold text-ink-muted">{t(`notificationsList.bucket.${bucket}`)}</h3>
          <ul className="flex flex-col">{part.map(row)}</ul>
        </section>
      ))}
    </div>
  )
}
