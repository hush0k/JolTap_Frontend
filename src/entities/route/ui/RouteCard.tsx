import { useId, useState } from 'react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { ChevronUp } from 'lucide-react'
import { MapPreview } from '@/shared/ui/MapPreview'
import { formatKm } from '../lib/formatRoute'
import type { RouteSummaryDto } from '../model/types'
import { RouteActions } from './RouteActions'
import { RouteBreakdown } from './RouteBreakdown'
import { RouteBudget } from './RouteBudget'
import { RouteComments } from './RouteComments'
import { RouteExpandToggle } from './RouteExpandToggle'
import { RouteGallery } from './RouteGallery'
import { RouteHeader } from './RouteHeader'
import { RouteLightbox } from './RouteLightbox'
import { RouteMetrics } from './RouteMetrics'
import { RoutePoints } from './RoutePoints'
import { RouteRating } from './RouteRating'
import { RouteStory } from './RouteStory'

export type RouteCardProps = {
  route: RouteSummaryDto
  defaultOpen?: boolean
  // Replaces the built-in map placeholder
  mapSlot?: ReactNode
  // Extra content appended to the expanded block
  moreSlot?: ReactNode
  className?: string
}

export function RouteCard({ route, defaultOpen = false, mapSlot, moreSlot, className = '' }: RouteCardProps) {
  const { t, i18n } = useTranslation('route')
  const [open, setOpen] = useState(defaultOpen)
  const [commentsOpen, setCommentsOpen] = useState(false)
  const [rating, setRating] = useState<number | null>(route.myRating)
  const [zoom, setZoom] = useState(1)
  const [photoIndex, setPhotoIndex] = useState<number | null>(null)
  const headingId = useId()
  const moreId = useId()

  const hasMore = route.budget !== null || route.stops.length > 0 || route.commentsCount > 0 || route.comments.length > 0
  const toggle = () => setOpen((v) => !v)

  const points = route.stops.map((s) => ({ id: s.id, label: s.name, lat: s.lat, lng: s.lng, kind: s.type }))
  const segments = route.stops.slice(1).map((s, i) => ({
    fromId: route.stops[i].id,
    toId: s.id,
    distanceLabel: t('route.kmCount', { km: formatKm(Math.max(0, s.km - route.stops[i].km), i18n.language) }),
  }))

  return (
    <article
      aria-labelledby={headingId}
      className={`flex flex-col gap-3 rounded-lg bg-card px-4 pb-4 pt-4 ${className}`}
    >
      <RouteHeader route={route} />
      <RouteMetrics route={route} headingId={headingId} />
      {mapSlot ?? (
        <MapPreview
          points={points}
          segments={segments}
          zoom={open ? zoom : 1}
          onZoomChange={open ? setZoom : undefined}
          ariaLabel={t('route.mapLabel', { title: route.title })}
          onOpen={() => {}}
        />
      )}
      <RouteGallery photos={route.photos} onOpen={setPhotoIndex} />
      {route.story && <RouteStory story={route.story} />}
      {route.budget && !open ? (
        <RouteBudget budget={route.budget} open={open} onToggle={toggle} controlsId={moreId} />
      ) : (
        hasMore &&
        !open && (
          <div className="flex justify-center">
            <RouteExpandToggle open={open} onToggle={toggle} controlsId={moreId} />
          </div>
        )
      )}
      <div id={moreId} hidden={!open} className="flex flex-col gap-4">
        {open && (
          <>
            {route.budget && <RouteBreakdown budget={route.budget} days={route.durationDays} />}
            <RoutePoints stops={route.stops} distanceKm={route.distanceKm} />
            <RouteRating value={rating} onChange={setRating} />
            <button
              type="button"
              onClick={toggle}
              className="flex h-11 items-center justify-center gap-1 self-center rounded-field text-button font-semibold text-ink"
            >
              {t('route.collapse')}
              <ChevronUp aria-hidden className="size-4" />
            </button>
            <RouteComments
              comments={route.comments}
              count={route.commentsCount}
              open={commentsOpen}
              onToggle={() => setCommentsOpen((v) => !v)}
            />
            {moreSlot}
          </>
        )}
      </div>
      <RouteActions
        route={route}
        onViewComments={
          open
            ? undefined
            : () => {
                setOpen(true)
                setCommentsOpen(true)
              }
        }
      />
      {photoIndex !== null && (
        <RouteLightbox
          photos={route.photos}
          index={photoIndex}
          onIndexChange={setPhotoIndex}
          onClose={() => setPhotoIndex(null)}
        />
      )}
    </article>
  )
}
