import { ChevronRight, MapPin } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { formatKm } from '@/entities/route'
import type { SearchPlace, SearchRoute } from '../model/types'
import { HighlightMatch } from './HighlightMatch'

const rowClass =
  'flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-left hover:bg-surface-soft focus-visible:outline-2 focus-visible:outline-focus-ring'

function RouteCover() {
  return (
    <svg viewBox="0 0 48 48" width="48" height="48" aria-hidden className="shrink-0 rounded-pill">
      <rect width="48" height="48" className="fill-active-bg" />
      <path d="M0 40 L16 20 L26 32 L34 22 L48 40 V48 H0Z" className="fill-primary" />
      <circle cx="35" cy="12" r="4" className="fill-surface-soft" />
    </svg>
  )
}

export function RouteRow({ route, term, onSelect }: { route: SearchRoute; term: string; onSelect: (route: SearchRoute) => void }) {
  const { t, i18n } = useTranslation('route')
  const meta = [
    route.km !== null && t('route.kmCount', { km: formatKm(route.km, i18n.language) }),
    route.days !== null && t('route.daysCount', { count: route.days }),
  ].filter(Boolean)
  return (
    <li>
      <button type="button" onClick={() => onSelect(route)} className={rowClass}>
        <RouteCover />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-button-lg text-ink">
            <HighlightMatch text={route.title} term={term} />
          </span>
          {meta.length > 0 && <span className="block truncate text-body-sm text-ink-muted">{meta.join(' · ')}</span>}
        </span>
        <ChevronRight aria-hidden size={20} className="shrink-0 text-ink-muted" />
      </button>
    </li>
  )
}

export function PlaceRow({ place, term, onSelect }: { place: SearchPlace; term: string; onSelect: (place: SearchPlace) => void }) {
  return (
    <li>
      <button type="button" onClick={() => onSelect(place)} className={rowClass}>
        <span aria-hidden className="flex size-12 shrink-0 items-center justify-center rounded-pill bg-surface-soft text-ink">
          <MapPin size={20} />
        </span>
        <span className="min-w-0 flex-1 truncate text-button-lg text-ink">
          <HighlightMatch text={place.name} term={term} />
        </span>
        <ChevronRight aria-hidden size={20} className="shrink-0 text-ink-muted" />
      </button>
    </li>
  )
}
