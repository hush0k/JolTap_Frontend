import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { formatTripDates, type TripDto } from '@/entities/companion-trip'
import { Avatar } from '@/shared/ui/Avatar'
import { Modal } from '@/shared/ui/Modal'

export type TripDetailsModalProps = { trip: TripDto | null; onClose: () => void; actions: ReactNode }

export function TripDetailsModal({ trip, onClose, actions }: TripDetailsModalProps) {
  const { t, i18n } = useTranslation('companionsBoard')
  const { t: tc } = useTranslation('companionTrip')
  return (
    <Modal open={trip !== null} onClose={onClose} title={t('companionsBoard.details')}>
      {trip && (
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2.5">
            <Avatar src={trip.author.avatarUrl ?? undefined} alt={trip.author.name} size={40} />
            <span className="text-body-sm font-semibold text-ink">{trip.author.name}</span>
          </div>
          <h3 className="text-section-title font-semibold text-ink">{trip.destination}</h3>
          {trip.originName && <p className="text-body-sm text-ink-muted">{t('companionsBoard.from', { place: trip.originName })}</p>}
          <p className="font-mono text-body-sm text-ink">
            {formatTripDates(trip.startDate, trip.endDate, i18n.language)} · {t('companionsBoard.days', { count: trip.durationDays })}
          </p>
          <p className="text-body-sm text-ink">
            {tc(`companionTrip.transport.${trip.transportType}`)} · {t('companionsBoard.seats', { left: Math.max(0, trip.peopleCount - trip.acceptedCount), total: trip.peopleCount })}
          </p>
          {trip.description && <p className="whitespace-pre-line text-body text-ink">{trip.description}</p>}
          <div className="flex gap-2">{actions}</div>
        </div>
      )}
    </Modal>
  )
}
