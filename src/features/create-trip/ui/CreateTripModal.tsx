import { type FormEvent, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { TRANSPORT_TYPES } from '@/entities/companion-trip'
import { hasMapKey } from '@/shared/config'
import { Alert } from '@/shared/ui/Alert'
import { Button } from '@/shared/ui/Button'
import { Chip } from '@/shared/ui/Chip'
import { DatePicker } from '@/shared/ui/DatePicker'
import { FieldHint } from '@/shared/ui/Field'
import { Input } from '@/shared/ui/Input'
import { MapPicker } from '@/shared/ui/MapPicker'
import { Modal } from '@/shared/ui/Modal'
import { Stepper } from '@/shared/ui/Stepper'
import { Textarea } from '@/shared/ui/Textarea'
import { useCreateTrip } from '../api/useCreateTrip'
import { buildTripInput, type TripField, type TripFormValues } from '../lib/buildTripInput'

const empty: TripFormValues = { destination: '', originName: '', origin: null, from: '', to: '', peopleCount: 2, transportType: null, description: '' }

export type CreateTripModalProps = { open: boolean; onClose: () => void }

export function CreateTripModal({ open, onClose }: CreateTripModalProps) {
  const { t } = useTranslation('createTrip')
  const { t: tc } = useTranslation('companionTrip')
  const create = useCreateTrip()
  const [values, setValues] = useState<TripFormValues>(empty)
  const [invalid, setInvalid] = useState<TripField[]>([])
  const set = (patch: Partial<TripFormValues>) => setValues((current) => ({ ...current, ...patch }))
  const errorOf = (field: TripField) => (invalid.includes(field) ? t(`createTrip.errors.${field}`) : undefined)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const result = buildTripInput(values)
    if ('invalid' in result) return setInvalid(result.invalid)
    setInvalid([])
    create.mutate(result.input, {
      onSuccess: () => {
        setValues(empty)
        onClose()
      },
    })
  }

  return (
    <Modal open={open} onClose={onClose} title={t('createTrip.title')}>
      <form onSubmit={submit} noValidate className="flex max-h-[70dvh] flex-col gap-4 overflow-y-auto">
        <Input
          label={t('createTrip.destination')}
          placeholder={t('createTrip.destinationPlaceholder')}
          value={values.destination}
          maxLength={255}
          error={errorOf('destination')}
          onChange={(e) => set({ destination: e.target.value })}
        />
        <Input
          label={t('createTrip.originName')}
          optional
          value={values.originName}
          maxLength={255}
          onChange={(e) => set({ originName: e.target.value })}
        />
        <div className="flex flex-col gap-2">
          <span className="text-body-sm font-semibold text-ink">{t('createTrip.origin')}</span>
          {hasMapKey ? (
            <MapPicker
              points={values.origin ? [{ id: 'origin', label: t('createTrip.originPoint'), ...values.origin }] : []}
              onPick={(lat, lng) => set({ origin: { lat, lng } })}
              onMove={(_id, lat, lng) => set({ origin: { lat, lng } })}
              ariaLabel={t('createTrip.mapLabel')}
            />
          ) : (
            <p className="text-body-sm text-ink-muted">{t('createTrip.noMap')}</p>
          )}
          <FieldHint variant="error" message={errorOf('origin')} />
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <DatePicker label={t('createTrip.from')} value={values.from} onValueChange={(from) => set({ from })} error={errorOf('from')} />
          <DatePicker label={t('createTrip.to')} value={values.to} onValueChange={(to) => set({ to })} error={errorOf('to')} />
        </div>
        <Stepper
          label={t('createTrip.peopleCount')}
          value={values.peopleCount}
          min={1}
          max={10}
          onChange={(peopleCount) => set({ peopleCount })}
        />
        <div className="flex flex-col gap-2">
          <span id="trip-transport" className="text-body-sm font-semibold text-ink">{t('createTrip.transport')}</span>
          <div role="group" aria-labelledby="trip-transport" className="flex flex-wrap gap-2">
            {TRANSPORT_TYPES.map((type) => (
              <Chip key={type} selected={values.transportType === type} onClick={() => set({ transportType: type })}>
                {tc(`companionTrip.transport.${type}`)}
              </Chip>
            ))}
          </div>
          <FieldHint variant="error" message={errorOf('transportType')} />
        </div>
        <Textarea
          label={t('createTrip.description')}
          optional
          maxLength={300}
          value={values.description}
          onChange={(e) => set({ description: e.target.value })}
        />
        {create.isError && <Alert title={t('createTrip.failed')} />}
        <div className="flex gap-2">
          <Button type="submit" loading={create.isPending} className="flex-1">
            {t('createTrip.publish')}
          </Button>
          <Button type="button" variant="outline" fit="fit" onClick={onClose}>
            {t('createTrip.cancel')}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
