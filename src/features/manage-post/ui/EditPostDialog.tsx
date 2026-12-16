import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/ui/Button'
import { Modal } from '@/shared/ui/Modal'
import { Textarea } from '@/shared/ui/Textarea'
import { useEditPost } from '../api/useManagePost'

const MAX_LENGTH = 2000

type EditPostDialogProps = {
  postId: string
  text: string
  onClose: () => void
}

// Mounted only while open, so the field always starts from the current text
export function EditPostDialog({ postId, text, onClose }: EditPostDialogProps) {
  const { t } = useTranslation('managePost')
  const edit = useEditPost(postId)
  const [value, setValue] = useState(text)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (value.trim() === text) return onClose()
    edit.mutate(value.trim(), { onSuccess: onClose })
  }

  return (
    <Modal open onClose={onClose} variant="modal" title={t('managePost.editTitle')}>
      <form onSubmit={submit} className="flex flex-col gap-4">
        <Textarea
          aria-label={t('managePost.editLabel')}
          autoFocus
          value={value}
          maxLength={MAX_LENGTH}
          error={edit.isError ? t('managePost.editError') : undefined}
          onChange={(e) => setValue(e.target.value)}
        />
        <div className="flex gap-2">
          <Button type="submit" loading={edit.isPending}>{t('managePost.save')}</Button>
          <Button type="button" variant="outline" onClick={onClose}>{t('managePost.cancel')}</Button>
        </div>
      </form>
    </Modal>
  )
}
