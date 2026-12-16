import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Plus, Users } from 'lucide-react'
import { TripCard, useMyTrips, useTrips, useUnseenRequests, type TripDto } from '@/entities/companion-trip'
import { useCurrentUserId } from '@/entities/user'
import { CreateTripModal } from '@/features/create-trip'
import { JoinTripButton } from '@/features/join-trip'
import { CloseTripButton, TripRequestsModal } from '@/features/manage-trip-requests'
import { useDebounce } from '@/shared/lib/useDebounce'
import { Button } from '@/shared/ui/Button'
import { CounterBadge } from '@/shared/ui/CounterBadge'
import { EmptyState } from '@/shared/ui/EmptyState'
import { SearchInput } from '@/shared/ui/SearchInput'
import { Skeleton } from '@/shared/ui/Skeleton'
import { Tabs } from '@/shared/ui/Tabs'
import { MyRequestsList } from './MyRequestsList'
import { TripDetailsModal } from './TripDetailsModal'

type Tab = 'all' | 'mine' | 'requests'

export function CompanionsBoard() {
  const { t } = useTranslation('companionsBoard')
  const [tab, setTab] = useState<Tab>('all')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(0)
  const [creating, setCreating] = useState(false)
  const [opened, setOpened] = useState<TripDto | null>(null)
  const [managing, setManaging] = useState<string | null>(null)
  const destination = useDebounce(query.trim(), 300)

  const all = useTrips(destination, page)
  const mine = useMyTrips(page)
  const current = tab === 'mine' ? mine : all
  const me = useCurrentUserId().data
  const unseen = useUnseenRequests().data ?? []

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

  const changeTab = (value: string) => {
    setTab(value === 'mine' || value === 'requests' ? value : 'all')
    setPage(0)
  }

  const trips = current.data?.content ?? []
  const totalPages = current.data?.totalPages ?? 0

  return (
    <section className="flex min-w-0 flex-col gap-4 px-4 py-4 lg:py-6">
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-h1 font-semibold text-ink">{t('companionsBoard.title')}</h1>
          <p className="text-body-sm text-ink-muted">{t('companionsBoard.subtitle')}</p>
        </div>
        <Button fit="fit" iconLeft={<Plus aria-hidden size={18} />} onClick={() => setCreating(true)}>
          {t('companionsBoard.create')}
        </Button>
      </header>

      {tab === 'all' && (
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
      )}

      <Tabs
        variant="segment"
        aria-label={t('companionsBoard.title')}
        value={tab}
        onChange={changeTab}
        items={[
          { value: 'all', label: t('companionsBoard.tabAll') },
          { value: 'mine', label: t('companionsBoard.tabMine') },
          { value: 'requests', label: t('companionsBoard.tabRequests') },
        ]}
      />

      {tab === 'requests' ? (
        <MyRequestsList page={page} />
      ) : current.isPending ? (
        <div className="flex flex-col gap-3" aria-busy>
          <Skeleton className="h-44 rounded-md" />
          <Skeleton className="h-44 rounded-md" />
        </div>
      ) : current.isError ? (
        <EmptyState title={t('companionsBoard.failed')} action={<Button fit="fit" onClick={() => void current.refetch()}>{t('companionsBoard.retry')}</Button>} />
      ) : trips.length === 0 ? (
        <EmptyState icon={Users} title={t('companionsBoard.emptyTitle')} text={t('companionsBoard.emptyText')} />
      ) : (
        <ul className="flex flex-col gap-3">
          {trips.map((trip) => (
            <li key={trip.id}>
              <TripCard trip={trip} onOpen={() => setOpened(trip)} actions={actionsFor(trip)} />
            </li>
          ))}
        </ul>
      )}

      {tab !== 'requests' && totalPages > 1 && (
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

      <TripRequestsModal tripId={managing} onClose={() => setManaging(null)} />
      <CreateTripModal open={creating} onClose={() => setCreating(false)} />
      <TripDetailsModal trip={opened} onClose={() => setOpened(null)} actions={opened ? actionsFor(opened) : null} />
    </section>
  )
}
