import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/ui/Button'
import { Modal } from '@/shared/ui/Modal'
import { Textarea } from '@/shared/ui/Textarea'
import { useEditRoute } from '../api/useManageRoute'

const MAX_LENGTH = 2000

type EditRouteDialogProps = {
  routeId: string
  story: string
  onClose: () => void
}

// Mounted only while open, so the field always starts from the current story
export function EditRouteDialog({ routeId, story, onClose }: EditRouteDialogProps) {
  const { t } = useTranslation('manageRoute')
  const edit = useEditRoute(routeId)
  const [value, setValue] = useState(story)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (value.trim() !== story) edit.mutate(value.trim())
    onClose()
  }

  return (
    <Modal open onClose={onClose} variant="modal" title={t('manageRoute.editTitle')}>
      <form onSubmit={submit} className="flex flex-col gap-4">
        <Textarea
          aria-label={t('manageRoute.editLabel')}
          autoFocus
          value={value}
          maxLength={MAX_LENGTH}
          onChange={(e) => setValue(e.target.value)}
        />
        <div className="flex gap-2">
          <Button type="submit">{t('manageRoute.save')}</Button>
          <Button type="button" variant="outline" onClick={onClose}>{t('manageRoute.cancel')}</Button>
        </div>
      </form>
    </Modal>
  )
}
