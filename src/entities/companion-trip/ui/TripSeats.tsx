import { useTranslation } from 'react-i18next'
import { Avatar } from '@/shared/ui/Avatar'
import type { TripDto } from '../model/types'

const MAX_SHOWN = 5

// Accepted companions as avatars, free seats as dashed circles, then "Looking for: N of M"
export function TripSeats({ trip }: { trip: Pick<TripDto, 'peopleCount' | 'acceptedCount' | 'acceptedMembers'> }) {
  const { t } = useTranslation('companionTrip')
  const left = Math.max(0, trip.peopleCount - trip.acceptedCount)
  const members = trip.acceptedMembers.slice(0, MAX_SHOWN)
  const empty = Math.min(left, MAX_SHOWN - members.length)

  return (
    <div className="flex items-center gap-2">
      <span className="flex items-center -space-x-2" aria-hidden>
        {members.map((member) => (
          <Avatar key={member.id} src={member.avatarUrl ?? undefined} alt={member.name} size={32} className="ring-2 ring-card" />
        ))}
        {Array.from({ length: empty }, (_, index) => (
          <span key={index} className="size-8 rounded-pill border border-dashed border-ink-muted bg-card" />
        ))}
      </span>
      <p className="text-body-sm text-ink">
        {t('companionTrip.seeking')} <span className="font-mono font-semibold">{left}</span> {t('companionTrip.of')}{' '}
        <span className="font-mono font-semibold">{trip.peopleCount}</span>
      </p>
    </div>
  )
}
