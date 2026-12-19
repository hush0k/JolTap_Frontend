import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Avatar } from '@/shared/ui/Avatar'
import { Tag } from '@/shared/ui/Tag'
import { formatBudget } from '../lib/formatBudget'
import { formatTripDates } from '../lib/formatTripDates'
import type { TripDto } from '../model/types'
import { TripSeats } from './TripSeats'

export type TripCardProps = {
  trip: TripDto
  // Join / manage buttons supplied by features
  actions?: ReactNode
  // Opens the details; only the title is the control
  onOpen?: () => void
  // Opens the author's profile
  onAuthorClick?: () => void
}

export function TripCard({ trip, actions, onOpen, onAuthorClick }: TripCardProps) {
  const { t, i18n } = useTranslation('companionTrip')
  const title = (
    <>
      {trip.destination}
      {trip.originName && <span className="font-normal text-ink-muted"> · {t('companionTrip.from', { place: trip.originName })}</span>}
    </>
  )

  const identity = (
    <>
      <Avatar src={trip.author.avatarUrl ?? undefined} alt={trip.author.name} size={40} />
      <span className="flex min-w-0 flex-col items-start">
        <span className="max-w-full truncate text-body-sm font-semibold text-ink">{trip.author.name}</span>
        {trip.mutualFriendsCount > 0 && (
          <span className="text-counter text-ink-muted">{t('companionTrip.mutual', { count: trip.mutualFriendsCount })}</span>
        )}
      </span>
    </>
  )
  const identityClass = 'flex min-w-0 items-center gap-2.5 text-left'

  return (
    <article className="flex flex-col gap-3 rounded-none bg-card p-4 md:p-5 lg:rounded-md lg:shadow-card">
      <header className="flex items-center gap-2.5">
        {onAuthorClick ? (
          <button
            type="button"
            onClick={onAuthorClick}
            aria-label={t('companionTrip.authorProfile', { name: trip.author.name })}
            className={`${identityClass} rounded-md`}
          >
            {identity}
          </button>
        ) : (
          <div className={identityClass}>{identity}</div>
        )}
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
      <div className="flex items-end justify-between gap-3">
        <p className="font-mono text-body-sm text-ink">
          {formatTripDates(trip.startDate, trip.endDate, i18n.language)} ·{' '}
          {t('companionTrip.days', { count: trip.durationDays })}
        </p>
        {trip.budgetPerPerson !== null && (
          <p className="shrink-0 text-right text-counter text-ink-muted">
            <span className="block font-mono">{formatBudget(trip.budgetPerPerson)}</span>
            {t('companionTrip.perPerson')}
          </p>
        )}
      </div>
      <TripSeats trip={trip} />
      <div className="flex flex-wrap gap-2">
        {trip.transportTypes.map((type) => (
          <Tag key={type}>{t(`companionTrip.transport.${type}`)}</Tag>
        ))}
        {trip.tags.map((tag) => (
          <Tag key={tag}>{t(`companionTrip.tag.${tag}`)}</Tag>
        ))}
      </div>
      {trip.description && <p className="line-clamp-2 text-body-sm text-ink">{trip.description}</p>}
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </article>
  )
}
