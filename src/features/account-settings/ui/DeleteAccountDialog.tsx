import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/ui/Button'
import { Modal } from '@/shared/ui/Modal'
import { useDeleteAccount } from '../api/useAccount'

type DeleteAccountDialogProps = { onClose: () => void }

export function DeleteAccountDialog({ onClose }: DeleteAccountDialogProps) {
  const { t } = useTranslation('accountSettings')
  const remove = useDeleteAccount()

  return (
    <Modal open onClose={onClose} variant="modal" title={t('accountSettings.deleteTitle')}>
      <p className="text-body text-ink-muted">{t('accountSettings.deleteText')}</p>
      {remove.isError && <p role="alert" className="text-body-sm text-danger">{t('accountSettings.deleteError')}</p>}
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={onClose}>{t('accountSettings.cancel')}</Button>
        <Button loading={remove.isPending} onClick={() => remove.mutate()} className="bg-danger! text-on-primary!">
          {t('accountSettings.delete')}
        </Button>
      </div>
    </Modal>
  )
}
