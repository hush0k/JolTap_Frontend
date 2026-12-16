import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/ui/Button'
import { useCloseTrip } from '../api/useDecideRequest'

// Stops taking requests: the listing stays visible as closed
export function CloseTripButton({ tripId }: { tripId: string }) {
  const { t } = useTranslation('manageTripRequests')
  const close = useCloseTrip(tripId)
  return (
    <Button size="sm" variant="text" fit="fit" loading={close.isPending} onClick={() => close.mutate()}>
      {t('manageTripRequests.close')}
    </Button>
  )
}
