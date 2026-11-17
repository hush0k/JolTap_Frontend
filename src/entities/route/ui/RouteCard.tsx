import { useId, useState } from 'react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { MapPreview } from '@/shared/ui/MapPreview'
import { formatKm } from '../lib/formatRoute'
import type { RouteSummaryDto } from '../model/types'
import { RouteActions } from './RouteActions'
import { RouteBudget } from './RouteBudget'
import { RouteGallery } from './RouteGallery'
import { RouteHeader } from './RouteHeader'
import { RouteMetrics } from './RouteMetrics'
import { RouteStory } from './RouteStory'

export type RouteCardProps = {
  route: RouteSummaryDto
  defaultOpen?: boolean
  // Replaces the built-in map placeholder
  mapSlot?: ReactNode
  // Content of the expanded block (filled in a later step)
  moreSlot?: ReactNode
  className?: string
}

// Fixed id from the design; one expanded card per page is assumed
const MORE_ID = 'rp-more'

export function RouteCard({ route, defaultOpen = false, mapSlot, moreSlot, className = '' }: RouteCardProps) {
  const { t, i18n } = useTranslation('route')
  const [open, setOpen] = useState(defaultOpen)
  const headingId = useId()

  const points = route.stops.map((s) => ({ id: s.id, label: s.name, lat: s.lat, lng: s.lng, kind: s.type }))
  const segments = route.stops.slice(1).map((s, i) => ({
    fromId: route.stops[i].id,
    toId: s.id,
    distanceLabel: t('route.kmCount', { km: formatKm(Math.max(0, s.km - route.stops[i].km), i18n.language) }),
  }))

  return (
    <article
      aria-labelledby={headingId}
      className={`flex flex-col gap-3 rounded-lg bg-card px-4 pb-4 pt-4 shadow-raised ${className}`}
    >
      <RouteHeader route={route} />
      <RouteMetrics route={route} headingId={headingId} />
      {mapSlot ?? (
        <MapPreview
          points={points}
          segments={segments}
          ariaLabel={t('route.mapLabel', { title: route.title })}
          onOpen={() => {}}
        />
      )}
      <RouteGallery photos={route.photos} />
      {route.story && <RouteStory story={route.story} />}
      {route.budget && (
        <RouteBudget budget={route.budget} open={open} onToggle={() => setOpen((v) => !v)} controlsId={MORE_ID} />
      )}
      <div id={MORE_ID} hidden={!open}>
        {open && moreSlot}
      </div>
      <RouteActions route={route} />
    </article>
  )
}
