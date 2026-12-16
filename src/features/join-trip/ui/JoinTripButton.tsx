import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Check } from 'lucide-react'
import type { TripDto } from '@/entities/companion-trip'
import { Button } from '@/shared/ui/Button'
import { JoinTripModal } from './JoinTripModal'

// "Become a companion" → contact popup → "Request sent". Closed trips cannot be joined.
export function JoinTripButton({ trip }: { trip: Pick<TripDto, 'id' | 'status' | 'requestedByMe'> }) {
  const { t } = useTranslation('joinTrip')
  const [open, setOpen] = useState(false)

  if (trip.requestedByMe) {
    return (
      <Button variant="outline" size="sm" fit="fit" disabled iconLeft={<Check aria-hidden size={16} />}>
        {t('joinTrip.sent')}
      </Button>
    )
  }
  if (trip.status === 'CLOSED') {
    return (
      <Button size="sm" fit="fit" disabled>
        {t('joinTrip.closed')}
      </Button>
    )
  }
  return (
    <>
      <Button size="sm" fit="fit" onClick={() => setOpen(true)}>
        {t('joinTrip.join')}
      </Button>
      <JoinTripModal tripId={trip.id} open={open} onClose={() => setOpen(false)} />
    </>
  )
}
