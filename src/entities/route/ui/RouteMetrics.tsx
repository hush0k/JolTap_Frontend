import { useTranslation } from 'react-i18next'
import { Tag } from '@/shared/ui/Tag'
import { formatKm, formatRouteDates } from '../lib/formatRoute'
import type { RouteSummaryDto } from '../model/types'

export function RouteMetrics({ route, headingId }: { route: RouteSummaryDto; headingId?: string }) {
  const { t, i18n } = useTranslation('route')
  const locale = i18n.language
  const difficulty = {
    easy: t('route.difficultyEasy'),
    medium: t('route.difficultyMedium'),
    hard: t('route.difficultyHard'),
    legendary: t('route.difficultyLegendary'),
  }[route.difficulty]

  const metrics = [
    route.dates ? formatRouteDates(route.dates.start, route.dates.end, locale) : null,
    t('route.daysCount', { count: route.durationDays }),
    t('route.peopleCount', { count: route.participants }),
    t('route.kmCount', { km: formatKm(route.distanceKm, locale) }),
    t('route.stopsCount', { count: route.stops.length }),
  ].filter((m): m is string => !!m)

  return (
    <div className="flex flex-col gap-3">
      <h2 id={headingId} className="text-card-title font-semibold text-ink">{route.title}</h2>
      <div className="flex flex-wrap gap-2">
        <Tag tone="active">{t('route.difficulty', { level: difficulty })}</Tag>
        <Tag tone="neutral">{route.region}</Tag>
      </div>
      <ul className="flex flex-wrap gap-x-3 gap-y-1 text-body-sm text-ink-muted">
        {metrics.map((m) => (
          <li key={m}>{m}</li>
        ))}
      </ul>
    </div>
  )
}
