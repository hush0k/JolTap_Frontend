import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Users } from 'lucide-react'
import { TripSeats, formatBudget, formatTripDates, type TripDto } from '@/entities/companion-trip'
import { Avatar } from '@/shared/ui/Avatar'
import { Modal } from '@/shared/ui/Modal'
import { Tag } from '@/shared/ui/Tag'

export type TripDetailsModalProps = { trip: TripDto | null; onClose: () => void; actions: ReactNode; onAuthorClick: (authorId: string) => void }

export function TripDetailsModal({ trip, onClose, actions, onAuthorClick }: TripDetailsModalProps) {
  const { t, i18n } = useTranslation('companionsBoard')
  const { t: tc } = useTranslation('companionTrip')
  return (
    <Modal open={trip !== null} onClose={onClose} title={t('companionsBoard.details')}>
      {trip && (
        <div className="flex max-h-[75dvh] flex-col gap-3 overflow-y-auto">
          <button
            type="button"
            onClick={() => onAuthorClick(trip.author.id)}
            aria-label={tc('companionTrip.authorProfile', { name: trip.author.name })}
            className="flex items-center gap-2.5 self-start rounded-md text-left"
          >
            <Avatar src={trip.author.avatarUrl ?? undefined} alt={trip.author.name} size={40} />
            <span className="flex flex-col items-start">
              <span className="text-body-sm font-semibold text-ink">{trip.author.name}</span>
              {trip.mutualFriendsCount > 0 && <span className="text-counter text-ink-muted">{tc('companionTrip.mutual', { count: trip.mutualFriendsCount })}</span>}
            </span>
          </button>
          <h3 className="text-h2 font-semibold text-ink">{trip.destination}</h3>
          {trip.originName && <p className="text-body-sm text-ink-muted">{tc('companionTrip.from', { place: trip.originName })}</p>}
          <p className="font-mono text-body-sm text-ink">
            {formatTripDates(trip.startDate, trip.endDate, i18n.language)} · {tc('companionTrip.days', { count: trip.durationDays })}
            {trip.budgetPerPerson !== null && <> · {formatBudget(trip.budgetPerPerson)} <span className="font-sans text-ink-muted">{tc('companionTrip.perPerson')}</span></>}
          </p>
          <TripSeats trip={trip} />
          <div className="flex flex-wrap gap-2">
            {trip.transportTypes.map((type) => <Tag key={type}>{tc(`companionTrip.transport.${type}`)}</Tag>)}
            {trip.tags.map((tag) => <Tag key={tag}>{tc(`companionTrip.tag.${tag}`)}</Tag>)}
          </div>
          {trip.description && (
            <section className="flex flex-col gap-1 border-t border-hairline pt-3">
              <h4 className="text-counter font-semibold uppercase text-ink-muted">{t('companionsBoard.descriptionTitle')}</h4>
              <p className="whitespace-pre-line text-body text-ink">{trip.description}</p>
              <p className="flex items-center gap-1.5 text-body-sm text-ink-muted">
                <Users aria-hidden size={16} /> {t('companionsBoard.joinPolicy')}: {tc(`companionTrip.joinPolicy.${trip.joinPolicy}`)}
              </p>
            </section>
          )}
          {trip.plan.length > 0 && (
            <section className="flex flex-col gap-2 border-t border-hairline pt-3">
              <h4 className="text-counter font-semibold uppercase text-ink-muted">{t('companionsBoard.plan')}</h4>
              <ol className="flex flex-col gap-2">
                {trip.plan.map((step, index) => (
                  <li key={`${step.order}-${step.title}`} className="flex items-center gap-3 text-body text-ink">
                    <span aria-hidden className="flex size-7 shrink-0 items-center justify-center rounded-pill bg-primary font-mono text-badge font-semibold text-on-primary">{index + 1}</span>
                    {step.title}
                  </li>
                ))}
              </ol>
            </section>
          )}
          <div className="flex flex-wrap items-center gap-2 border-t border-hairline pt-3">{actions}</div>
        </div>
      )}
    </Modal>
  )
}
