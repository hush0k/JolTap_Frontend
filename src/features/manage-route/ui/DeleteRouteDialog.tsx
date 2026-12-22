import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/ui/Button'
import { Modal } from '@/shared/ui/Modal'
import { useDeleteRoute } from '../api/useManageRoute'

type DeleteRouteDialogProps = {
  routeId: string
  onClose: () => void
}

export function DeleteRouteDialog({ routeId, onClose }: DeleteRouteDialogProps) {
  const { t } = useTranslation('manageRoute')
  const remove = useDeleteRoute(routeId)

  // The route disappears at once, the dialog does not wait for the server
  const confirm = () => {
    remove.mutate()
    onClose()
  }

  return (
    <Modal open onClose={onClose} variant="modal" title={t('manageRoute.deleteTitle')}>
      <p className="text-body text-ink-muted">{t('manageRoute.deleteText')}</p>
      <div className="flex gap-2">
        <Button onClick={confirm}>{t('manageRoute.delete')}</Button>
        <Button variant="outline" onClick={onClose}>{t('manageRoute.cancel')}</Button>
      </div>
    </Modal>
  )
}
