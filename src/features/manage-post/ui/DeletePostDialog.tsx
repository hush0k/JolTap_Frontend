import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/ui/Button'
import { Modal } from '@/shared/ui/Modal'
import { useDeletePost } from '../api/useManagePost'

type DeletePostDialogProps = {
  postId: string
  onClose: () => void
}

export function DeletePostDialog({ postId, onClose }: DeletePostDialogProps) {
  const { t } = useTranslation('managePost')
  const remove = useDeletePost(postId)

  // The post disappears at once, the dialog does not wait for the server
  const confirm = () => {
    remove.mutate()
    onClose()
  }

  return (
    <Modal open onClose={onClose} variant="modal" title={t('managePost.deleteTitle')}>
      <p className="text-body text-ink-muted">{t('managePost.deleteText')}</p>
      <div className="flex gap-2">
        <Button onClick={confirm}>
          {t('managePost.delete')}
        </Button>
        <Button variant="outline" onClick={onClose}>{t('managePost.cancel')}</Button>
      </div>
    </Modal>
  )
}
