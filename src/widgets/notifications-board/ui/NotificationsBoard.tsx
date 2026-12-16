import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Check, ChevronLeft } from 'lucide-react'
import { useNavigate } from 'react-router'
import {
  NOTIFICATION_GROUPS, groupOf, useMarkAllRead, useNotifications, useUnreadCount,
  type NotificationGroup,
} from '@/entities/notification'
import { NotificationsList } from '@/features/notifications-list'
import { Checkbox } from '@/shared/ui/Checkbox'
import { CounterBadge } from '@/shared/ui/CounterBadge'
import { Tabs } from '@/shared/ui/Tabs'

type Tab = 'all' | 'unread' | 'companions'
const PAGE_SIZE = 50

export function NotificationsBoard() {
  const { t } = useTranslation('notificationsBoard')
  const navigate = useNavigate()
  const [tab, setTab] = useState<Tab>('all')
  const [groups, setGroups] = useState<NotificationGroup[]>([])
  const unread = useUnreadCount().data ?? 0
  const markAll = useMarkAllRead()
  // Same query as the list below, so counts for the filter come from the cache
  const all = useNotifications(false, PAGE_SIZE).data?.content ?? []
  const countOf = (group: NotificationGroup) => all.filter((item) => groupOf(item.type) === group).length

  const toggle = (group: NotificationGroup) =>
    setGroups((current) => (current.includes(group) ? current.filter((g) => g !== group) : [...current, group]))

  const readAll = (
    <button
      type="button"
      onClick={() => markAll.mutate()}
      disabled={unread === 0 || markAll.isPending}
      className="inline-flex shrink-0 items-center gap-1.5 rounded-md px-1 py-2 text-button text-ink disabled:text-disabled-ink focus-visible:outline-2 focus-visible:outline-focus-ring"
    >
      <Check aria-hidden size={16} className="hidden lg:block" />
      {t('notificationsBoard.readAll')}
    </button>
  )

  return (
    <div className="mx-auto grid w-full max-w-5xl grid-cols-1 gap-6 px-4 py-3 lg:grid-cols-[minmax(0,1fr)_240px] lg:py-6">
      <section className="flex min-w-0 flex-col gap-3">
        <header className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <button type="button" aria-label={t('notificationsBoard.back')} onClick={() => void navigate(-1)} className="-ml-2 inline-flex size-11 items-center justify-center rounded-full active:bg-surface-soft lg:hidden">
              <ChevronLeft aria-hidden size={24} />
            </button>
            <div className="min-w-0">
              <h1 className="text-h1 font-semibold text-ink">{t('notificationsBoard.title')}</h1>
              <p className="hidden text-body-sm text-ink-muted lg:block">{t('notificationsBoard.subtitle', { count: unread })}</p>
            </div>
          </div>
          {readAll}
        </header>

        <div className="rounded-md bg-card p-2 shadow-card lg:p-3">
          <Tabs
            aria-label={t('notificationsBoard.title')}
            value={tab}
            onChange={(value) => setTab(value === 'unread' || value === 'companions' ? value : 'all')}
            items={[
              { value: 'all', label: t('notificationsBoard.tabAll') },
              {
                value: 'unread',
                label: (
                  <span className="inline-flex items-center gap-2">
                    {t('notificationsBoard.tabUnread')}
                    <CounterBadge count={unread} />
                  </span>
                ),
              },
              { value: 'companions', label: t('notificationsBoard.tabCompanions') },
            ]}
          />
          <div className="pt-2">
            <NotificationsList
              sections
              size={PAGE_SIZE}
              unreadOnly={tab === 'unread'}
              groups={tab === 'companions' ? ['companions'] : groups}
            />
          </div>
        </div>
      </section>

      <aside className="hidden self-start lg:block">
        <fieldset className="flex flex-col gap-3 rounded-md bg-card p-5 shadow-card">
          <legend className="sr-only">{t('notificationsBoard.show')}</legend>
          <h2 className="text-button-lg text-ink">{t('notificationsBoard.show')}</h2>
          {NOTIFICATION_GROUPS.map((group) => (
            <div key={group} className="flex items-center justify-between gap-2">
              <Checkbox label={t(`notificationsBoard.group.${group}`)} checked={groups.includes(group)} onChange={() => toggle(group)} />
              <span className="font-mono text-counter text-ink-muted">{countOf(group)}</span>
            </div>
          ))}
        </fieldset>
      </aside>
    </div>
  )
}
