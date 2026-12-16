import { useRef, useState } from 'react'
import { Bell, ArrowRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { useMarkAllRead, useUnreadCount } from '@/entities/notification'
import { NotificationsList } from '@/features/notifications-list'
import { CounterBadge } from '@/shared/ui/CounterBadge'
import { IconButton } from '@/shared/ui/IconButton'
import { Tabs } from '@/shared/ui/Tabs'

const CLOSE_DELAY_MS = 150

// Bell: hover or focus opens a preview, a click goes to the full page
export function NotificationsPopover() {
  const { t } = useTranslation('header')
  const [open, setOpen] = useState(false)
  const [tab, setTab] = useState<'all' | 'unread'>('all')
  const timer = useRef<number | undefined>(undefined)
  const unread = useUnreadCount().data ?? 0
  const markAll = useMarkAllRead()

  const show = () => {
    window.clearTimeout(timer.current)
    setOpen(true)
  }
  // A short delay lets the pointer travel from the bell to the panel
  const hide = () => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setOpen(false), CLOSE_DELAY_MS)
  }

  return (
    <div
      className="relative"
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) hide()
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') setOpen(false)
      }}
    >
      <IconButton icon={Bell} variant="bordered" size="lg" aria-label={t('header.notifications')} to="/notifications" />
      <CounterBadge count={unread} className="pointer-events-none absolute -right-1 -top-1 h-4.5! min-w-4.5! ring-surface!" />
      {open && (
        <div className="absolute right-0 top-full z-30 w-[380px] pt-2">
          <section aria-label={t('header.notifications')} className="flex max-h-[70vh] flex-col gap-2 overflow-y-auto rounded-md bg-card p-3 shadow-raised">
            <header className="flex items-center justify-between gap-3 px-2 pt-1">
              <h2 className="text-button-lg text-ink">{t('header.notifications')}</h2>
              <button
                type="button"
                onClick={() => markAll.mutate()}
                disabled={unread === 0}
                className="rounded-md text-button text-ink disabled:text-disabled-ink focus-visible:outline-2 focus-visible:outline-focus-ring"
              >
                {t('header.readAll')}
              </button>
            </header>
            <Tabs
              aria-label={t('header.notifications')}
              value={tab}
              onChange={(value) => setTab(value === 'unread' ? 'unread' : 'all')}
              items={[
                { value: 'all', label: t('header.tabAll') },
                {
                  value: 'unread',
                  label: (
                    <span className="inline-flex items-center gap-2">
                      {t('header.tabUnread')}
                      <CounterBadge count={unread} />
                    </span>
                  ),
                },
              ]}
            />
            <NotificationsList size={5} unreadOnly={tab === 'unread'} onNavigate={() => setOpen(false)} />
            <Link
              to="/notifications"
              onClick={() => setOpen(false)}
              className="flex items-center justify-center gap-1.5 rounded-md py-2 text-button text-ink hover:bg-surface-soft"
            >
              {t('header.allNotifications')}
              <ArrowRight aria-hidden size={16} />
            </Link>
          </section>
        </div>
      )}
    </div>
  )
}
