import { useState, type FormEvent, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useCurrentUser } from '@/entities/user'
import { Button } from '@/shared/ui/Button'
import { Input } from '@/shared/ui/Input'
import { useUpdateAccount } from '../api/useAccount'

const MIN = 2
const MAX = 64

type Values = { nickname: string; firstName: string; lastName: string }
type Errors = Partial<Record<keyof Values, string>>

function PersonalDataFields({ initial, header, footer }: { initial: Values; header?: ReactNode; footer?: ReactNode }) {
  const { t } = useTranslation('accountSettings')
  const update = useUpdateAccount()
  const [values, setValues] = useState(initial)
  const [errors, setErrors] = useState<Errors>({})
  const set = (key: keyof Values) => (e: { target: { value: string } }) => {
    setValues((v) => ({ ...v, [key]: e.target.value }))
    update.reset()
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const next: Errors = {}
    const trimmed = {
      nickname: values.nickname.trim(),
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
    }
    if (trimmed.nickname.length < MIN) next.nickname = t('accountSettings.tooShort', { min: MIN })
    // The backend cannot clear a name, so an empty one is simply not sent
    if (trimmed.firstName && trimmed.firstName.length < MIN) next.firstName = t('accountSettings.tooShort', { min: MIN })
    if (trimmed.lastName && trimmed.lastName.length < MIN) next.lastName = t('accountSettings.tooShort', { min: MIN })
    setErrors(next)
    if (Object.keys(next).length > 0) return
    update.mutate({
      nickname: trimmed.nickname,
      firstName: trimmed.firstName || undefined,
      lastName: trimmed.lastName || undefined,
    })
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-1 rounded-md bg-card p-4 shadow-card">
      {header}
      <Input label={t('accountSettings.nickname')} value={values.nickname} maxLength={MAX} error={errors.nickname} onChange={set('nickname')} />
      <Input label={t('accountSettings.firstName')} value={values.firstName} maxLength={MAX} error={errors.firstName} onChange={set('firstName')} />
      <Input label={t('accountSettings.lastName')} value={values.lastName} maxLength={MAX} error={errors.lastName} onChange={set('lastName')} />
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" loading={update.isPending}>{t('accountSettings.save')}</Button>
        {update.isSuccess && <p role="status" className="text-body-sm text-success">{t('accountSettings.saved')}</p>}
        {update.isError && <p role="alert" className="text-body-sm text-danger">{t('accountSettings.saveError')}</p>}
      </div>
      {footer}
    </form>
  )
}

// Mounted once the profile is loaded, so the fields start from the current values
// header and footer: optional blocks inside the white card, above the fields and below the save row
export function PersonalDataForm({ header, footer }: { header?: ReactNode; footer?: ReactNode }) {
  const user = useCurrentUser().data
  if (!user) return null
  return (
    <PersonalDataFields
      header={header}
      footer={footer}
      initial={{ nickname: user.username, firstName: user.firstName ?? '', lastName: user.lastName ?? '' }}
    />
  )
}
