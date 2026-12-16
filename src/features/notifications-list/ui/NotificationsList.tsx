import { useNavigate } from 'react-router'
import { useTranslation } from 'react-i18next'
import { BellOff } from 'lucide-react'
import {
  NotificationItem, groupByDay, groupOf, useMarkRead, useNotifications,
  type NotificationDto, type NotificationGroup,
} from '@/entities/notification'
import { Button } from '@/shared/ui/Button'
import { EmptyState } from '@/shared/ui/EmptyState'
import { Skeleton } from '@/shared/ui/Skeleton'
import { NotificationActions } from './NotificationActions'

export type NotificationsListProps = {
  unreadOnly?: boolean
  size?: number
  // Only these groups are shown; empty or missing = all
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
  const query = useNotifications(unreadOnly, size)
  const markRead = useMarkRead()

  if (query.isPending) return <Skeleton className="h-40 rounded-md" />
  if (query.isError) {
    return <EmptyState title={t('notificationsList.failed')} action={<Button fit="fit" onClick={() => void query.refetch()}>{t('notificationsList.retry')}</Button>} />
  }

  const items = query.data.content.filter((item) => !groups?.length || groups.includes(groupOf(item.type)))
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
