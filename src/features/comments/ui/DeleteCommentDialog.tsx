import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/ui/Button'
import { Modal } from '@/shared/ui/Modal'
import { useDeleteComment } from '../api/useComments'
import type { CommentTarget } from '../model/types'

type DeleteCommentDialogProps = {
  target: CommentTarget
  commentId: string
  hasReplies: boolean
  open: boolean
  onClose: () => void
}

export function DeleteCommentDialog({ target, commentId, hasReplies, open, onClose }: DeleteCommentDialogProps) {
  const { t } = useTranslation('comments')
  const remove = useDeleteComment(target, commentId)

  return (
    <Modal open={open} onClose={onClose} variant="modal" title={t('comments.deleteTitle')}>
      <p className="text-body text-ink-muted">{hasReplies ? t('comments.deleteWithReplies') : t('comments.deleteText')}</p>
      {remove.isError && <p role="alert" className="text-body-sm text-ink-muted">{t('comments.deleteError')}</p>}
      <div className="flex gap-2">
        <Button loading={remove.isPending} onClick={() => remove.mutate(undefined, { onSuccess: onClose })}>
          {t('comments.delete')}
        </Button>
        <Button variant="outline" onClick={onClose}>{t('comments.cancel')}</Button>
      </div>
    </Modal>
  )
}
