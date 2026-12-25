import { useId, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Star } from 'lucide-react'
import { MapPreview } from '@/shared/ui/MapPreview'
import { useRouteBudget } from '../api/useRouteBudget'
import { useRecordSeenRoute } from '../model/useRecordSeenRoute'
import { formatKm, formatRating } from '../lib/formatRoute'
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
  // Share button supplied by a feature, next to the comment button
  shareSlot?: ReactNode
  // Menu drawn in the header in place of the plain More button
  menuSlot?: ReactNode
  // Extra content appended to the expanded block
  moreSlot?: ReactNode
  // Comments block supplied by a feature; the card only owns the open state
  // Rating control supplied by a feature; without it the rating lives in local state
  renderRating?: (myRating: number | null) => ReactNode
  renderComments?: (comments: { open: boolean; onClose: () => void }) => ReactNode
  onAuthorClick?: () => void
  // Offline view: nothing that needs the server (rating, actions, comments)
  readOnly?: boolean
  className?: string
}

export function RouteCard({ route, defaultOpen = false, mapSlot, menuSlot, moreSlot, shareSlot, renderComments, renderRating, onAuthorClick, readOnly = false, className = '' }: RouteCardProps) {
  const { t, i18n } = useTranslation('route')
  const [open, setOpen] = useState(defaultOpen)
  const [commentsOpen, setCommentsOpen] = useState(false)
  const [rating, setRating] = useState<number | null>(route.myRating)
  const [zoom, setZoom] = useState(1)
  const [portraitSingle, setPortraitSingle] = useState(false)
  const [photoIndex, setPhotoIndex] = useState<number | null>(null)
  const headingId = useId()
  const moreId = useId()

  const { budget } = useRouteBudget(route, open)
  const articleRef = useRef<HTMLElement>(null)
  useRecordSeenRoute(articleRef, route, budget, !readOnly)
  const hasMore = route.budget !== null || route.budgetDeferred === true || route.stops.length > 0 || route.commentsCount > 0 || renderComments !== undefined
  // One portrait photo sits next to the map (70/30); everything else stacks
  const sideBySide = portraitSingle && route.photos.length === 1
  const toggle = () => setOpen((v) => !v)

  const points = route.stops.map((s) => ({ id: s.id, label: s.name, lat: s.lat, lng: s.lng, kind: s.type }))
  const segments = route.stops.slice(1).map((s, i) => ({
    fromId: route.stops[i].id,
    toId: s.id,
    distanceLabel: t('route.kmCount', { km: formatKm(Math.max(0, s.km - route.stops[i].km), i18n.language) }),
  }))

  return (
    <article
      ref={articleRef}
      aria-labelledby={headingId}
      className={`flex flex-col gap-3 rounded-lg bg-card px-4 pb-4 pt-4 ${className}`}
    >
      <RouteHeader route={route} onAuthorClick={onAuthorClick} moreSlot={menuSlot} hideMore={readOnly} />
      <RouteMetrics route={route} headingId={headingId} />
      <div className={sideBySide ? 'flex items-stretch gap-3' : 'contents'}>
        <div className={sideBySide ? 'w-[70%] min-w-0' : 'contents'}>
          {mapSlot ?? (
            <MapPreview
              points={points}
              segments={segments}
              zoom={open ? zoom : 1}
              onZoomChange={open ? setZoom : undefined}
              ariaLabel={t('route.mapLabel', { title: route.title })}
              onOpen={readOnly ? undefined : () => {}}
            />
          )}
        </div>
        <div className={sideBySide ? 'flex w-[30%] min-w-0' : 'contents'}>
          <RouteGallery photos={route.photos} onOpen={setPhotoIndex} side={sideBySide} onPortraitChange={setPortraitSingle} />
        </div>
      </div>
      {route.story && <RouteStory story={route.story} />}
      {route.budget || route.budgetDeferred ? (
        <RouteBudget budget={budget} open={open} onToggle={toggle} controlsId={moreId} />
      ) : (
        hasMore && (
          <div className="flex justify-center">
            <RouteExpandToggle open={open} onToggle={toggle} controlsId={moreId} />
          </div>
        )
      )}
      <div id={moreId} hidden={!open} className="flex flex-col gap-4">
        {open && (
          <>
            {budget && <RouteBreakdown budget={budget} days={route.durationDays} />}
            <RoutePoints stops={route.stops} distanceKm={route.distanceKm} />
            {!readOnly && (
              <RouteComments count={route.commentsCount} open={commentsOpen} onToggle={() => setCommentsOpen((v) => !v)}>
                {renderComments?.({ open: commentsOpen, onClose: () => setCommentsOpen(false) })}
              </RouteComments>
            )}
            {moreSlot}
          </>
        )}
      </div>
      <p className="flex items-center gap-1.5 text-body-sm text-ink-muted">
        <Star aria-hidden className="size-4 fill-current text-accent" />
        {route.rating ? (
          <>
            <span className="font-mono text-num font-semibold text-ink">{formatRating(route.rating.avg, i18n.language)}</span>
            <span>{t('route.ratingCount', { count: route.rating.count })}</span>
          </>
        ) : (
          <span>{t('route.ratingNone')}</span>
        )}
      </p>
      {!readOnly && (
        <>
          {renderRating ? renderRating(route.myRating) : <RouteRating value={rating} onChange={setRating} />}
          <RouteActions
            route={route}
            shareSlot={shareSlot}
            onCommentClick={
              renderComments
                ? () => {
                    setOpen(true)
                    setCommentsOpen(open ? !commentsOpen : true)
                  }
                : undefined
            }
            onViewComments={
              open
                ? undefined
                : () => {
                    setOpen(true)
                    setCommentsOpen(true)
                  }
            }
          />
        </>
      )}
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
