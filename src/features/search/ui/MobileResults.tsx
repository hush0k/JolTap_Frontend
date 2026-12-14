import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Tabs } from '@/shared/ui/Tabs'
import { isEmptyResults } from '../lib/search'
import type { SearchPerson, SearchPlace, SearchResults, SearchRoute } from '../model/types'
import { PersonRow, type PersonRowProps } from './PersonRow'
import { PlaceRow, RouteRow } from './ResultRows'
import { ListSkeleton, Section } from './SearchDropdown'
import { SearchEmpty } from './SearchEmpty'

type Tab = 'all' | 'people' | 'routes' | 'places'

type MobileResultsProps = {
  query: string
  term: string
  isPending: boolean
  isError: boolean
  data?: SearchResults
  follow: PersonRowProps['follow']
  onSelectPerson: (person: SearchPerson) => void
  onSelectRoute: (route: SearchRoute) => void
  onSelectPlace: (place: SearchPlace) => void
  onClearQuery: () => void
}

// Results of the mobile search: tabs with counts, then the matching sections
export function MobileResults(props: MobileResultsProps) {
  const { query, term, isPending, isError, data, follow } = props
  const { t } = useTranslation('search')
  const [tab, setTab] = useState<Tab>('all')

  if (isPending) return <ListSkeleton />
  if (isError || !data) return <p className="py-6 text-center text-body-sm text-ink-muted">{t('search.error')}</p>
  if (isEmptyResults(data)) return <SearchEmpty query={query} onClear={props.onClearQuery} />

  const count = (n: number) => <span className="ml-1 text-caption text-ink-muted">{n}</span>
  const items: { value: Tab; label: string; n: number }[] = [
    { value: 'all', label: t('search.all'), n: data.people.length + data.routes.length + data.places.length },
    { value: 'people', label: t('search.people'), n: data.people.length },
    { value: 'routes', label: t('search.routes'), n: data.routes.length },
    { value: 'places', label: t('search.places'), n: data.places.length },
  ]
  const shows = (section: Exclude<Tab, 'all'>) => (tab === 'all' || tab === section) && data[section].length > 0

  return (
    <div className="flex flex-col gap-2">
      <Tabs
        aria-label={t('search.resultTypes')}
        value={tab}
        onChange={(value) => setTab(value as Tab)}
        items={items.map((item) => ({ value: item.value, label: <>{item.label}{count(item.n)}</> }))}
        className="-mx-4 border-b border-hairline px-4"
      />
      {shows('people') && (
        <Section title={t('search.people')} titleId="search-people">
          <ul className="flex flex-col">
            {data.people.map((person) => (
              <PersonRow key={person.id} person={person} term={term} follow={follow} onSelect={props.onSelectPerson} round />
            ))}
          </ul>
        </Section>
      )}
      {shows('routes') && (
        <Section title={t('search.routes')} titleId="search-routes">
          <ul className="flex flex-col">
            {data.routes.map((route) => <RouteRow key={route.id} route={route} term={term} onSelect={props.onSelectRoute} />)}
          </ul>
        </Section>
      )}
      {shows('places') && (
        <Section title={t('search.places')} titleId="search-places">
          <ul className="flex flex-col">
            {data.places.map((place) => <PlaceRow key={place.id} place={place} term={term} onSelect={props.onSelectPlace} />)}
          </ul>
        </Section>
      )}
    </div>
  )
}
