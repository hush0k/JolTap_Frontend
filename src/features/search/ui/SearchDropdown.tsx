import type { ReactNode } from 'react'
import { X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Skeleton, SkeletonGroup } from '@/shared/ui/Skeleton'
import { isEmptyResults } from '../lib/search'
import type { RecentPerson, SearchPerson, SearchPlace, SearchResults, SearchRoute } from '../model/types'
import { PersonAvatar } from './PersonAvatar'
import { PersonRow } from './PersonRow'
import { PlaceRow, RouteRow } from './ResultRows'
import { SearchEmpty } from './SearchEmpty'

type Status = { isPending: boolean; isError: boolean }

export type SearchDropdownProps = {
  // Trimmed text in the field; empty shows recent searches and suggestions
  query: string
  results: Status & { term: string; data?: SearchResults }
  suggested: Status & { data?: SearchPerson[] }
  recent: { items: RecentPerson[]; onPick: (person: RecentPerson) => void; onRemove: (id: string) => void; onClear: () => void }
  followed: ReadonlySet<string>
  onToggleFollow: (id: string) => void
  onSelectPerson: (person: SearchPerson) => void
  onSelectRoute: (route: SearchRoute) => void
  onSelectPlace: (place: SearchPlace) => void
  onClearQuery: () => void
}

const panel = 'absolute left-0 top-full z-30 mt-2 max-h-[calc(100vh-6rem)] w-105 overflow-y-auto rounded-md bg-card p-2 shadow-raised'

function Section({ title, titleId, children }: { title: string; titleId: string; children: ReactNode }) {
  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-1">
      <h3 id={titleId} className="px-3 pb-1 pt-2 text-section-title text-ink">
        {title}
      </h3>
      {children}
    </section>
  )
}

function ListSkeleton() {
  return (
    <SkeletonGroup className="flex flex-col gap-3 px-3 py-2">
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex items-center gap-3">
          <Skeleton className="size-12" variant="image" />
          <Skeleton className="h-4 w-40" />
        </div>
      ))}
    </SkeletonGroup>
  )
}

function RecentList({ recent }: { recent: SearchDropdownProps['recent'] }) {
  const { t } = useTranslation('search')
  return (
    <section aria-labelledby="search-recent" className="px-3 pb-2 pt-2">
      <div className="flex items-center justify-between">
        <h3 id="search-recent" className="text-section-title text-ink">
          {t('search.recent')}
        </h3>
        <button
          type="button"
          onClick={recent.onClear}
          className="h-11 cursor-pointer rounded-field px-2 text-button text-active-ink focus-visible:outline-2 focus-visible:outline-focus-ring"
        >
          {t('search.clearRecent')}
        </button>
      </div>
      <ul className="flex flex-wrap gap-2">
        {recent.items.map((person) => (
          <li key={person.id} className="flex items-center rounded-field bg-surface-soft">
            <button
              type="button"
              onClick={() => recent.onPick(person)}
              className="flex h-11 min-w-0 cursor-pointer items-center gap-2 rounded-field pl-2 pr-1 focus-visible:outline-2 focus-visible:outline-focus-ring"
            >
              <PersonAvatar name={person.name} src={person.avatarUrl} className="size-7 rounded-xs text-caption" />
              <span className="max-w-32 truncate text-button-lg text-ink">{person.name}</span>
            </button>
            <button
              type="button"
              aria-label={t('search.removeRecent', { name: person.name })}
              onClick={() => recent.onRemove(person.id)}
              className="flex size-11 cursor-pointer items-center justify-center rounded-field text-ink-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-focus-ring"
            >
              <X aria-hidden size={16} />
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function SearchDropdown(props: SearchDropdownProps) {
  const { query, results, suggested, recent, followed, onToggleFollow, onSelectPerson, onSelectRoute, onSelectPlace } = props
  const { t } = useTranslation('search')

  const failed = <p className="px-3 py-6 text-center text-body-sm text-ink-muted">{t('search.error')}</p>
  const personRow = (person: SearchPerson, term: string) => (
    <PersonRow key={person.id} person={person} term={term} followed={followed.has(person.id)} onSelect={onSelectPerson} onToggleFollow={onToggleFollow} />
  )

  if (!query) {
    return (
      <div className={panel}>
        {recent.items.length > 0 && <RecentList recent={recent} />}
        <Section title={t('search.suggested')} titleId="search-suggested">
          {suggested.isPending ? <ListSkeleton /> : suggested.isError || !suggested.data ? failed : (
            <ul className="flex flex-col">{suggested.data.map((person) => personRow(person, ''))}</ul>
          )}
        </Section>
      </div>
    )
  }

  const { data, term } = results
  if (results.isPending) return <div className={panel}><ListSkeleton /></div>
  if (results.isError || !data) return <div className={panel}>{failed}</div>
  if (isEmptyResults(data)) {
    return (
      <div className={panel}>
        <SearchEmpty query={query} onClear={props.onClearQuery} />
      </div>
    )
  }
  return (
    <div className={panel}>
      {data.people.length > 0 && (
        <Section title={t('search.people')} titleId="search-people">
          <ul className="flex flex-col">{data.people.map((person) => personRow(person, term))}</ul>
        </Section>
      )}
      {data.routes.length > 0 && (
        <Section title={t('search.routes')} titleId="search-routes">
          <ul className="flex flex-col">
            {data.routes.map((route) => <RouteRow key={route.id} route={route} term={term} onSelect={onSelectRoute} />)}
          </ul>
        </Section>
      )}
      {data.places.length > 0 && (
        <Section title={t('search.places')} titleId="search-places">
          <ul className="flex flex-col">
            {data.places.map((place) => <PlaceRow key={place.id} place={place} term={term} onSelect={onSelectPlace} />)}
          </ul>
        </Section>
      )}
    </div>
  )
}
