import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Avatar } from '@/shared/ui/Avatar'
import { Tag } from '@/shared/ui/Tag'
import { formatTripDates } from '../lib/formatTripDates'
import type { TripDto } from '../model/types'

export type TripCardProps = {
  trip: TripDto
  // Join / manage buttons supplied by features
  actions?: ReactNode
  // Opens the details; only the title is the control
  onOpen?: () => void
}

export function TripCard({ trip, actions, onOpen }: TripCardProps) {
  const { t, i18n } = useTranslation('companionTrip')
  const left = Math.max(0, trip.peopleCount - trip.acceptedCount)
  const title = (
    <>
      {trip.destination}
      {trip.originName && <span className="font-normal text-ink-muted"> · {t('companionTrip.from', { place: trip.originName })}</span>}
    </>
  )

  return (
    <article className="flex flex-col gap-3 rounded-md bg-card p-4 shadow-card md:p-5">
      <header className="flex items-center gap-2.5">
        <Avatar src={trip.author.avatarUrl ?? undefined} alt={trip.author.name} size={40} />
        <span className="min-w-0 truncate text-body-sm font-semibold text-ink">{trip.author.name}</span>
      </header>
      <h3 className="text-section-title font-semibold text-ink">
        {onOpen ? (
          <button type="button" onClick={onOpen} className="rounded-md text-left">
            {title}
          </button>
        ) : (
          title
        )}
      </h3>
      <p className="font-mono text-body-sm text-ink">
        {formatTripDates(trip.startDate, trip.endDate, i18n.language)} ·{' '}
        {t('companionTrip.days', { count: trip.durationDays })}
      </p>
      <p className="text-body-sm text-ink">
        {t('companionTrip.seeking')} <span className="font-mono font-semibold">{left}</span> {t('companionTrip.of')}{' '}
        <span className="font-mono font-semibold">{trip.peopleCount}</span>
      </p>
      <div className="flex flex-wrap gap-2">
        <Tag>{t(`companionTrip.transport.${trip.transportType}`)}</Tag>
      </div>
      {trip.description && <p className="line-clamp-2 text-body-sm text-ink">{trip.description}</p>}
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </article>
  )
}
