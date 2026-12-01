import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Flag, Landmark, MapPin, Mountain, Tent, Utensils } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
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

const TYPE_ICONS: Record<RouteStop['type'], LucideIcon> = {
  start: MapPin,
  viewpoint: Mountain,
  camp: Tent,
  food: Utensils,
  sight: Landmark,
  finish: Flag,
}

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
          <li key={stop.id} className="flex items-start gap-3">
            <span aria-hidden className="flex size-6 shrink-0 items-center justify-center rounded-pill bg-forest-700 font-mono text-badge font-semibold text-card">
              {i + 1}
            </span>
            <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-md bg-surface-soft text-ink">
              {(() => {
                const Icon = TYPE_ICONS[stop.type]
                return <Icon className="size-5" />
              })()}
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-body font-semibold text-ink">{stop.name}</span>
              <span className="text-badge text-ink-muted">{t(TYPE_KEYS[stop.type])}</span>
              {stop.note && <p className="text-body-sm text-ink-muted">{stop.note}</p>}
            </div>
            <p className="flex shrink-0 flex-col items-end font-mono text-badge text-ink-muted">
              <span className="font-semibold text-ink">{t('route.kmCount', { km: formatKm(stop.km, i18n.language) })}</span>
              {stop.time && <time>{stop.time}</time>}
            </p>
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
