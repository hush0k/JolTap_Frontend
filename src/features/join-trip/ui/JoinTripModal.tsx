import { type FormEvent, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Alert } from '@/shared/ui/Alert'
import { Button } from '@/shared/ui/Button'
import { Input } from '@/shared/ui/Input'
import { Modal } from '@/shared/ui/Modal'
import { Textarea } from '@/shared/ui/Textarea'
import { useJoinTrip } from '../api/useJoinTrip'

const CONTACT_MAX = 255
const MESSAGE_MAX = 300

export type JoinTripModalProps = {
  tripId: string
  open: boolean
  onClose: () => void
  onSent?: () => void
}

export function JoinTripModal({ tripId, open, onClose, onSent }: JoinTripModalProps) {
  const { t } = useTranslation('joinTrip')
  const join = useJoinTrip(tripId)
  const [contact, setContact] = useState('')
  const [message, setMessage] = useState('')
  const [touched, setTouched] = useState(false)

  const trimmed = contact.trim()
  const error = touched && !trimmed ? t('joinTrip.contactRequired') : undefined

  const submit = (event: FormEvent) => {
    event.preventDefault()
    setTouched(true)
    if (!trimmed) return
    join.mutate(
      { contact: trimmed, message: message.trim() || undefined },
      {
        onSuccess: () => {
          setContact('')
          setMessage('')
          setTouched(false)
          onSent?.()
          onClose()
        },
      },
    )
  }

  return (
    <Modal open={open} onClose={onClose} title={t('joinTrip.title')}>
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <p className="text-body-sm text-ink-muted">{t('joinTrip.hint')}</p>
        <Input
          label={t('joinTrip.contactLabel')}
          placeholder={t('joinTrip.contactPlaceholder')}
          value={contact}
          maxLength={CONTACT_MAX}
          error={error}
          onChange={(e) => setContact(e.target.value)}
          onBlur={() => setTouched(true)}
          autoComplete="off"
        />
        <Textarea
          label={t('joinTrip.messageLabel')}
          optional
          value={message}
          maxLength={MESSAGE_MAX}
          onChange={(e) => setMessage(e.target.value)}
        />
        {join.isError && <Alert title={t('joinTrip.failed')} />}
        <div className="flex gap-2">
          <Button type="submit" loading={join.isPending} className="flex-1">
            {t('joinTrip.send')}
          </Button>
          <Button type="button" variant="outline" onClick={onClose} fit="fit">
            {t('joinTrip.cancel')}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
