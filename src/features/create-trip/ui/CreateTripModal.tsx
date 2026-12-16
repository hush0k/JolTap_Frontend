import { type FormEvent, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { TRANSPORT_TYPES, TRIP_TAGS, type TransportType, type TripTag } from '@/entities/companion-trip'
import { useCountries } from '@/entities/location'
import { groupDigits } from '@/shared/lib'
import { Alert } from '@/shared/ui/Alert'
import { Button } from '@/shared/ui/Button'
import { Chip } from '@/shared/ui/Chip'
import { DatePicker } from '@/shared/ui/DatePicker'
import { FieldHint } from '@/shared/ui/Field'
import { Input } from '@/shared/ui/Input'
import { Modal } from '@/shared/ui/Modal'
import { PlaceInput } from '@/shared/ui/PlaceInput'
import { Stepper } from '@/shared/ui/Stepper'
import { Textarea } from '@/shared/ui/Textarea'
import { useCreateTrip } from '../api/useCreateTrip'
import { buildTripInput, type TripField, type TripFormValues } from '../lib/buildTripInput'

const empty: TripFormValues = { destination: '', originName: '', origin: null, from: '', to: '', peopleCount: 2, transportTypes: [], tags: [], budget: '', countryId: '', description: '' }

export type CreateTripModalProps = { open: boolean; onClose: () => void }

export function CreateTripModal({ open, onClose }: CreateTripModalProps) {
  const { t } = useTranslation('createTrip')
  const { t: tc } = useTranslation('companionTrip')
  const { i18n } = useTranslation()
  const create = useCreateTrip()
  const countries = useCountries(i18n.language)
  const [values, setValues] = useState<TripFormValues>(empty)
  const [invalid, setInvalid] = useState<TripField[]>([])
  // The country comes from the picked destination, so the form has no country field
  const countryOf = (code?: string) => countries.data?.find((country) => code && country.isoCode?.toUpperCase() === code)?.id ?? ''
  const set = (patch: Partial<TripFormValues>) => setValues((current) => ({ ...current, ...patch }))
  const toggle = <T,>(list: T[], item: T) => (list.includes(item) ? list.filter((value) => value !== item) : [...list, item])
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
    <Modal open={open} onClose={onClose} title={t('createTrip.title')} wide>
      <form onSubmit={submit} noValidate className="flex flex-col gap-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <PlaceInput
            reserveHint={false}
            label={t('createTrip.originName')}
            placeholder={t('createTrip.originPlaceholder')}
            value={values.originName}
            error={errorOf('origin')}
            // Typing again invalidates the picked coordinates until a suggestion is chosen
            onTextChange={(originName) => set({ originName, origin: null })}
            onSelect={(place) => set({ originName: place.name, origin: { lat: place.lat, lng: place.lng } })}
          />
          <PlaceInput
            reserveHint={false}
            label={t('createTrip.destination')}
            placeholder={t('createTrip.destinationPlaceholder')}
            value={values.destination}
            error={errorOf('destination')}
            onTextChange={(destination) => set({ destination, countryId: '' })}
            onSelect={(place) => set({ destination: place.name, countryId: countryOf(place.countryCode) })}
          />
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <DatePicker reserveHint={false} label={t('createTrip.from')} value={values.from} onValueChange={(from) => set({ from })} error={errorOf('from')} />
          <DatePicker reserveHint={false} label={t('createTrip.to')} value={values.to} onValueChange={(to) => set({ to })} error={errorOf('to')} />
        </div>
        <Stepper
          label={t('createTrip.peopleCount')}
          value={values.peopleCount}
          min={1}
          max={10}
          onChange={(peopleCount) => set({ peopleCount })}
        />
        <Input
          reserveHint={false}
          label={t('createTrip.budget')}
          optional
          inputMode="numeric"
          value={values.budget}
          error={errorOf('budget')}
          onChange={(e) => set({ budget: groupDigits(e.target.value) })}
        />
        <div className="flex flex-col gap-2">
          <span id="trip-transport" className="text-body-sm font-semibold text-ink">{t('createTrip.transport')}</span>
          <div role="group" aria-labelledby="trip-transport" className="flex flex-wrap gap-2">
            {TRANSPORT_TYPES.map((type: TransportType) => (
              <Chip key={type} selected={values.transportTypes.includes(type)} onClick={() => set({ transportTypes: toggle(values.transportTypes, type) })}>
                {tc(`companionTrip.transport.${type}`)}
              </Chip>
            ))}
          </div>
          <FieldHint variant="error" message={errorOf('transportTypes')} reserve={false} />
        </div>
        <div className="flex flex-col gap-2">
          <span id="trip-tags" className="text-body-sm font-semibold text-ink">{t('createTrip.tags')}</span>
          <div role="group" aria-labelledby="trip-tags" className="flex flex-wrap gap-2">
            {TRIP_TAGS.map((tag: TripTag) => (
              <Chip key={tag} selected={values.tags.includes(tag)} onClick={() => set({ tags: toggle(values.tags, tag) })}>
                {tc(`companionTrip.tag.${tag}`)}
              </Chip>
            ))}
          </div>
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
