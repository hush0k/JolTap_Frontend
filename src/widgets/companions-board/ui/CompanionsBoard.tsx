import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { ChevronDown, Plus, SlidersHorizontal, Users } from 'lucide-react'
import {
  TripCard, emptyFilters, useMyRequests, useMyTrips, useTrips, useUnseenRequests,
  type TripDto, type TripFilters, type TripSort,
} from '@/entities/companion-trip'
import { useCurrentUserId } from '@/entities/user'
import { CreateTripModal } from '@/features/create-trip'
import { JoinTripButton } from '@/features/join-trip'
import { CloseTripButton, TripRequestsModal } from '@/features/manage-trip-requests'
import { useDebounce } from '@/shared/lib'
import { Button } from '@/shared/ui/Button'
import { CounterBadge } from '@/shared/ui/CounterBadge'
import { EmptyState } from '@/shared/ui/EmptyState'
import { Modal } from '@/shared/ui/Modal'
import { SearchInput } from '@/shared/ui/SearchInput'
import { Skeleton } from '@/shared/ui/Skeleton'
import { Switch } from '@/shared/ui/Switch'
import { Tabs } from '@/shared/ui/Tabs'
import { countActive } from '../lib/activeFilters'
import { ActiveFilters } from './ActiveFilters'
import { BoardSidebar } from './BoardSidebar'
import { FiltersPanel } from './FiltersPanel'
import { MyRequestsList } from './MyRequestsList'
import { TripDetailsModal } from './TripDetailsModal'

type Tab = 'all' | 'mine' | 'requests'
const sortKeys: Record<TripSort, 'sortNewest' | 'sortSoonest' | 'sortCheapest'> = {
  newest: 'sortNewest', soonest: 'sortSoonest', cheapest: 'sortCheapest',
}

export function CompanionsBoard() {
  const { t } = useTranslation('companionsBoard')
  const navigate = useNavigate()
  const openAuthor = (id: string) => void navigate(`/users/${encodeURIComponent(id)}`)
  const [tab, setTab] = useState<Tab>('all')
  const [filters, setFilters] = useState<TripFilters>(emptyFilters)
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<TripSort>('newest')
  const [page, setPage] = useState(0)
  const [creating, setCreating] = useState(false)
  const [sheet, setSheet] = useState(false)
  const [opened, setOpened] = useState<TripDto | null>(null)
  const [managing, setManaging] = useState<string | null>(null)

  const search = useDebounce(query.trim(), 300)
  const effective: TripFilters = { ...filters, destination: search, mine: tab === 'mine' }
  const list = useTrips(effective, sort, page)
  const mineCount = useMyTrips(0).data?.totalElements ?? 0
  const requestsCount = useMyRequests(0).data?.totalElements ?? 0
  const me = useCurrentUserId().data
  const unseen = useUnseenRequests().data ?? []

  const change = (next: TripFilters) => {
    setFilters(next)
    setPage(0)
  }
  const pickDestination = (destination: string) => {
    setQuery(destination)
    setTab('all')
    setPage(0)
  }

  const actionsFor = (trip: TripDto) => {
    if (trip.author.id !== me) return <JoinTripButton trip={trip} />
    const fresh = unseen.filter((request) => request.tripId === trip.id).length
    return (
      <>
        <Button size="sm" variant="outline" fit="fit" onClick={() => setManaging(trip.id)}>
          {t('companionsBoard.manage')}
          <CounterBadge count={fresh} aria-label={t('companionsBoard.newRequests', { count: fresh })} />
        </Button>
        {trip.status === 'OPEN' && <CloseTripButton tripId={trip.id} />}
      </>
    )
  }

  const trips = list.data?.content ?? []
  const total = list.data?.totalElements ?? 0
  const totalPages = list.data?.totalPages ?? 0
  const activeCount = countActive(filters)

  return (
    <div className="mx-auto grid w-full max-w-app grid-cols-1 gap-6 px-4 py-4 lg:grid-cols-[300px_minmax(0,1fr)_300px] lg:px-6 lg:py-6">
      <aside className="hidden self-start rounded-md bg-card p-5 shadow-card lg:sticky lg:top-24 lg:block lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto">
        <FiltersPanel filters={filters} onChange={change} />
      </aside>

      <section className="flex min-w-0 flex-col gap-4">
        <header className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-h1 font-semibold text-ink">{t('companionsBoard.title')}</h1>
            <p className="hidden text-body-sm text-ink-muted sm:block">{t('companionsBoard.subtitle')}</p>
          </div>
          <Button fit="fit" iconLeft={<Plus aria-hidden size={18} />} onClick={() => setCreating(true)}>
            {t('companionsBoard.create')}
          </Button>
        </header>

        <SearchInput
          label={t('companionsBoard.search')}
          placeholder={t('companionsBoard.search')}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setPage(0)
          }}
          onClear={() => setQuery('')}
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <Tabs
            variant="segment"
            aria-label={t('companionsBoard.title')}
            value={tab}
            onChange={(value) => {
              setTab(value === 'mine' || value === 'requests' ? value : 'all')
              setPage(0)
            }}
            items={[
              { value: 'all', label: t('companionsBoard.tabAll') },
              { value: 'mine', label: <TabLabel text={t('companionsBoard.tabMine')} count={mineCount} /> },
              { value: 'requests', label: <TabLabel text={t('companionsBoard.tabRequests')} count={requestsCount} /> },
            ]}
          />
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" fit="fit" className="lg:hidden" iconLeft={<SlidersHorizontal aria-hidden size={16} />} onClick={() => setSheet(true)}>
              {t('companionsBoard.filtersButton')}
              <CounterBadge count={activeCount} />
            </Button>
            <Switch
              label={t('companionsBoard.freeSeats')}
              checked={filters.hasFreeSeats}
              onChange={(e) => change({ ...filters, hasFreeSeats: e.target.checked })}
            />
          </div>
        </div>

        {tab !== 'requests' && <ActiveFilters filters={filters} onChange={change} />}

        {tab === 'requests' ? (
          <MyRequestsList page={page} />
        ) : (
          <>
            <div className="flex items-center justify-between gap-3">
              <p className="text-body-sm text-ink-muted">{t('companionsBoard.found', { count: total })}</p>
              <label className="relative inline-flex items-center">
                <span className="sr-only">{t('companionsBoard.sortLabel')}</span>
                <select
                  value={sort}
                  onChange={(e) => {
                    setSort(e.target.value as TripSort)
                    setPage(0)
                  }}
                  className="h-9 cursor-pointer appearance-none rounded-md bg-transparent pr-6 text-button text-ink focus-visible:outline-2 focus-visible:outline-focus-ring"
                >
                  {(Object.keys(sortKeys) as TripSort[]).map((key) => (
                    <option key={key} value={key}>{t(`companionsBoard.${sortKeys[key]}`)}</option>
                  ))}
                </select>
                <ChevronDown aria-hidden size={16} className="pointer-events-none absolute right-0" />
              </label>
            </div>

            {list.isPending ? (
              <div className="flex flex-col gap-3" aria-busy>
                <Skeleton className="h-52 rounded-md" />
                <Skeleton className="h-52 rounded-md" />
              </div>
            ) : list.isError ? (
              <EmptyState title={t('companionsBoard.failed')} action={<Button fit="fit" onClick={() => void list.refetch()}>{t('companionsBoard.retry')}</Button>} />
            ) : trips.length === 0 ? (
              <EmptyState icon={Users} title={t('companionsBoard.emptyTitle')} text={t('companionsBoard.emptyText')} />
            ) : (
              <ul className="-mx-4 flex flex-col gap-3 lg:mx-0">
                {trips.map((trip) => (
                  <li key={trip.id}>
                    <TripCard trip={trip} onAuthorClick={() => openAuthor(trip.author.id)} onOpen={() => setOpened(trip)} actions={actionsFor(trip)} />
                  </li>
                ))}
              </ul>
            )}

            {totalPages > 1 && (
              <nav className="flex items-center justify-between" aria-label={t('companionsBoard.pages')}>
                <Button variant="outline" size="sm" fit="fit" disabled={page === 0} onClick={() => setPage(page - 1)}>
                  {t('companionsBoard.prev')}
                </Button>
                <span className="font-mono text-body-sm text-ink-muted">{page + 1} / {totalPages}</span>
                <Button variant="outline" size="sm" fit="fit" disabled={page + 1 >= totalPages} onClick={() => setPage(page + 1)}>
                  {t('companionsBoard.next')}
                </Button>
              </nav>
            )}
          </>
        )}
      </section>

      <aside className="hidden self-start lg:sticky lg:top-24 lg:block">
        <BoardSidebar onPickDestination={pickDestination} />
      </aside>

      <Modal open={sheet} onClose={() => setSheet(false)} title={t('companionsBoard.filters')}>
        <div className="flex max-h-[70dvh] flex-col gap-4 overflow-y-auto">
          <FiltersPanel filters={filters} onChange={change} />
        </div>
        <Button onClick={() => setSheet(false)}>{t('companionsBoard.showN', { count: total })}</Button>
      </Modal>
      <TripRequestsModal tripId={managing} onClose={() => setManaging(null)} />
      <CreateTripModal open={creating} onClose={() => setCreating(false)} />
      <TripDetailsModal trip={opened} onClose={() => setOpened(null)} actions={opened ? actionsFor(opened) : null} onAuthorClick={openAuthor} />
    </div>
  )
}

function TabLabel({ text, count }: { text: string; count: number }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      {text}
      <span className="font-mono text-counter text-ink-muted">{count}</span>
    </span>
  )
}
