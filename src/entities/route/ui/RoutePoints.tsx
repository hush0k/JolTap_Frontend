import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Tag } from '@/shared/ui/Tag'
import { formatKm } from '../lib/formatRoute'
import type { RouteStop } from '../model/types'

const COLLAPSED_COUNT = 3

const TYPE_KEYS = {
  start: 'route.stopStart',
  viewpoint: 'route.stopViewpoint',
  camp: 'route.stopCamp',
  food: 'route.stopFood',
  sight: 'route.stopSight',
  finish: 'route.stopFinish',
} as const

export function RoutePoints({ stops, distanceKm }: { stops: RouteStop[]; distanceKm: number }) {
  const { t, i18n } = useTranslation('route')
  const [all, setAll] = useState(false)
  if (stops.length === 0) return null
  const canCollapse = stops.length > COLLAPSED_COUNT
  const shown = all ? stops : stops.slice(0, COLLAPSED_COUNT)

  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-col gap-0.5">
        <h3 className="text-body font-semibold text-ink">{t('route.pointsTitle', { count: stops.length })}</h3>
        <p className="text-badge text-ink-muted">{t('route.pointsSum', { km: formatKm(distanceKm, i18n.language) })}</p>
      </div>
      <ol className="flex flex-col gap-3">
        {shown.map((stop, i) => (
          <li key={stop.id} className="flex gap-3">
            <span aria-hidden className="flex size-7 shrink-0 items-center justify-center rounded-pill bg-surface-soft font-mono text-num font-semibold text-ink">
              {i + 1}
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-body font-semibold text-ink">{stop.name}</span>
                <Tag tone="neutral">{t(TYPE_KEYS[stop.type])}</Tag>
              </div>
              {stop.note && <p className="text-body-sm text-ink-muted">{stop.note}</p>}
              <p className="flex gap-3 font-mono text-badge text-ink-muted">
                <span>{t('route.kmCount', { km: formatKm(stop.km, i18n.language) })}</span>
                {stop.time && <time>{stop.time}</time>}
              </p>
            </div>
          </li>
        ))}
      </ol>
      {canCollapse && (
        <button
          type="button"
          aria-expanded={all}
          onClick={() => setAll((v) => !v)}
          className="h-11 w-fit rounded-field text-button font-semibold text-ink"
        >
          {all ? t('route.pointsCollapse') : t('route.pointsShowAll', { count: stops.length })}
        </button>
      )}
    </section>
  )
}
