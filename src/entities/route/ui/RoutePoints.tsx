import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ChevronDown } from 'lucide-react'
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
  const lastIndex = stops.length - 1

  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-col gap-0.5">
        <h3 className="text-body font-semibold text-ink">{t('route.pointsTitle')}</h3>
        <p className="text-badge text-ink-muted">
          {t('route.stopsCount', { count: stops.length })} · {t('route.kmCount', { km: formatKm(distanceKm, i18n.language) })}
        </p>
      </div>
      <ol className="flex flex-col">
        {shown.map((stop, i) => {
          const isFirst = i === 0
          const isLast = i === lastIndex
          const hasLine = i < shown.length - 1
          const pill = isFirst ? 'route.stopStart' : isLast ? 'route.stopFinish' : null
          return (
            <li key={stop.id} className="flex items-stretch gap-3">
              <div className="flex shrink-0 flex-col items-center">
                <span aria-hidden className="flex size-7 shrink-0 items-center justify-center rounded-pill bg-active-bg font-mono text-badge font-semibold text-active-ink">
                  {i + 1}
                </span>
                {hasLine && <span aria-hidden className="w-px flex-1 border-l border-hairline" />}
              </div>
              <div className={`flex min-w-0 flex-1 items-start gap-3 ${hasLine ? 'pb-4' : ''}`}>
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="flex flex-wrap items-center gap-2 text-body font-semibold text-ink">
                    {stop.name}
                    {pill && (
                      <span className="rounded-pill bg-surface-soft px-2 py-0.5 text-badge font-semibold text-ink">{t(pill)}</span>
                    )}
                  </span>
                  {!pill && <span className="text-badge text-ink-muted">{t(TYPE_KEYS[stop.type])}</span>}
                  {stop.note && <p className="text-body-sm text-ink-muted">{stop.note}</p>}
                </div>
                <p className="flex shrink-0 flex-col items-end font-mono text-badge text-ink-muted">
                  <span className="font-semibold text-ink">{t('route.kmCount', { km: formatKm(stop.km, i18n.language) })}</span>
                  {stop.time && <time>{stop.time}</time>}
                </p>
              </div>
            </li>
          )
        })}
      </ol>
      {canCollapse && (
        <button
          type="button"
          aria-expanded={all}
          onClick={() => setAll((v) => !v)}
          className="flex h-11 w-fit items-center gap-1 rounded-field text-button font-semibold text-ink"
        >
          {all ? t('route.pointsCollapse') : t('route.pointsShowAll', { count: stops.length })}
          <ChevronDown aria-hidden className={`size-4 ${all ? 'rotate-180' : ''}`} />
        </button>
      )}
    </section>
  )
}
