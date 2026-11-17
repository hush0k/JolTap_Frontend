import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Avatar } from '@/shared/ui/Avatar'
import { formatRouteTime } from '../lib/formatRouteTime'
import type { RouteComment } from '../model/types'

const PAGE = 3

type RouteCommentsProps = {
  comments: RouteComment[]
  count: number
  open: boolean
  onToggle: () => void
}

export function RouteComments({ comments, count, open, onToggle }: RouteCommentsProps) {
  const { t, i18n } = useTranslation('route')
  const [visible, setVisible] = useState(PAGE)
  if (count === 0 && comments.length === 0) return null

  return (
    <section className="flex flex-col gap-3">
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className="h-11 w-fit rounded-field text-body-sm font-semibold text-ink"
      >
        {open ? t('route.commentsHide') : t('route.viewComments', { count })}
      </button>
      {open && (
        <>
          <ul className="flex flex-col gap-3">
            {comments.slice(0, visible).map((c) => (
              <li key={c.id} className="flex gap-2.5">
                <Avatar src={c.author.avatarUrl ?? undefined} alt={c.author.displayName} size={32} />
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <p className="flex flex-wrap items-baseline gap-x-2">
                    <span className="text-body-sm font-semibold text-ink">{c.author.displayName}</span>
                    <time dateTime={c.createdAt} className="text-badge text-ink-muted">
                      {formatRouteTime(c.createdAt, i18n.language)}
                    </time>
                  </p>
                  <p className="text-body-sm text-ink">{c.text}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center gap-x-4">
            {visible < comments.length && (
              <button
                type="button"
                onClick={() => setVisible((v) => v + PAGE)}
                className="h-11 w-fit rounded-field text-body-sm font-semibold text-ink"
              >
                {t('route.commentsMore')}
              </button>
            )}
            <span className="text-body-sm text-ink-muted">
              {t('route.commentsShown', { shown: Math.min(visible, comments.length), total: count })}
            </span>
          </div>
        </>
      )}
    </section>
  )
}
