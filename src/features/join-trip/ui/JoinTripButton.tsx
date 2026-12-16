import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Check } from 'lucide-react'
import type { TripDto } from '@/entities/companion-trip'
import { Button } from '@/shared/ui/Button'
import { useCancelJoinRequest } from '../api/useJoinTrip'
import { JoinTripModal } from './JoinTripModal'

type JoinableTrip = Pick<TripDto, 'id' | 'status' | 'peopleCount' | 'acceptedCount' | 'myRequestStatus' | 'requestedByMe'>

// "Become a companion" → contact popup → "Request sent" → "You are in" / "Declined"
export function JoinTripButton({ trip }: { trip: JoinableTrip }) {
  const { t } = useTranslation('joinTrip')
  const [open, setOpen] = useState(false)
  const cancel = useCancelJoinRequest(trip.id)
  const check = <Check aria-hidden size={16} />

  if (trip.myRequestStatus === 'ACCEPTED') {
    return <Button variant="outline" size="sm" fit="fit" disabled iconLeft={check}>{t('joinTrip.accepted')}</Button>
  }
  if (trip.myRequestStatus === 'REJECTED') {
    return <Button variant="outline" size="sm" fit="fit" disabled>{t('joinTrip.rejected')}</Button>
  }
  if (trip.requestedByMe) {
    return (
      <>
        <Button variant="outline" size="sm" fit="fit" disabled iconLeft={check}>{t('joinTrip.sent')}</Button>
        <Button variant="outline" size="sm" fit="fit" loading={cancel.isPending} onClick={() => cancel.mutate()}>{t('joinTrip.cancelRequest')}</Button>
      </>
    )
  }
  if (trip.status === 'CLOSED' || trip.acceptedCount >= trip.peopleCount) {
    return <Button size="sm" fit="fit" disabled>{trip.status === 'CLOSED' ? t('joinTrip.closed') : t('joinTrip.full')}</Button>
  }
  return (
    <>
      <Button size="sm" fit="fit" onClick={() => setOpen(true)}>{t('joinTrip.join')}</Button>
      <JoinTripModal tripId={trip.id} open={open} onClose={() => setOpen(false)} />
    </>
  )
}
