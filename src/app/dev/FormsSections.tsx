// TEMPORARY — delete after review.
import { useState } from 'react'
import { Heart, Mail, Plus, Search } from 'lucide-react'
import { Button } from '@/shared/ui/Button'
import { IconButton } from '@/shared/ui/IconButton'
import { Fab } from '@/shared/ui/Fab'
import { Input, PasswordInput } from '@/shared/ui/Input'
import { Textarea } from '@/shared/ui/Textarea'
import { SearchInput } from '@/shared/ui/SearchInput'
import { Checkbox } from '@/shared/ui/Checkbox'
import { Radio, RadioGroup } from '@/shared/ui/Radio'
import { Switch } from '@/shared/ui/Switch'
import { Stepper } from '@/shared/ui/Stepper'
import { Select } from '@/shared/ui/Select'
import { DatePicker } from '@/shared/ui/DatePicker'
import { FieldError, FieldHint, FieldLabel } from '@/shared/ui/Field'
import { Row, Section } from './Section'

const variants = ['primary', 'outline', 'text'] as const
const sizes = ['sm', 'md', 'lg'] as const

export function FormsSections() {
  const [search, setSearch] = useState('Almaty')
  const [clearable, setClearable] = useState('Clear me')
  const [checked, setChecked] = useState(true)
  const [radio, setRadio] = useState('a')
  const [on, setOn] = useState(true)
  const [qty, setQty] = useState(2)
  const [city, setCity] = useState('')
  const [date, setDate] = useState('')
  const options = [
    { value: 'alm', label: 'Almaty' },
    { value: 'ast', label: 'Astana' },
    { value: 'shy', label: 'Shymkent' },
  ]

  return (
    <>
      <Section title="Button">
        {variants.map((v) => (
          <Row key={v} label={v}>
            {sizes.map((s) => (
              <Button key={s} variant={v} size={s} fit="fit">{`${v} ${s}`}</Button>
            ))}
            <Button variant={v} fit="fit" disabled>Disabled</Button>
            <Button variant={v} fit="fit" loading>Loading</Button>
            <Button variant={v} fit="fit" iconLeft={<Plus size={18} />} iconRight={<Mail size={18} />}>Icons</Button>
          </Row>
        ))}
        <Row label="fit full">
          <Button fit="full">Full width</Button>
        </Row>
      </Section>

      <Section title="IconButton / Fab">
        <Row label="IconButton">
          {variants.map((v) => (
            <IconButton key={v} variant={v} icon={Heart} aria-label={v} />
          ))}
          <IconButton icon={Heart} size="sm" aria-label="small" />
          <IconButton icon={Heart} disabled aria-label="disabled" />
          <IconButton icon={Heart} loading aria-label="loading" />
        </Row>
        <Row label="Fab">
          <Fab icon={Plus} aria-label="md" />
          <Fab icon={Plus} size="lg" aria-label="lg" />
          <Fab icon={Plus} disabled aria-label="disabled" />
          <Fab icon={Plus} loading aria-label="loading" />
        </Row>
      </Section>

      <Section title="Input / PasswordInput / Textarea / SearchInput">
        <div className="grid gap-4 md:grid-cols-2">
          <Input label="Default" placeholder="Placeholder" />
          <Input label="Optional + hint" optional hint="Helpful hint" />
          <Input label="Error" error="Something is wrong" defaultValue="Bad" />
          <Input label="Success" success="Looks good" defaultValue="Good" />
          <Input label="Disabled" disabled defaultValue="Disabled" />
          <Input label="Start icon" startIcon={Search} placeholder="Search" />
          <Input label="Prefix" prefix="@" placeholder="username" />
          <Input label="Clearable" clearable value={clearable} onChange={(e) => setClearable(e.target.value)} onClear={() => setClearable('')} />
          <PasswordInput label="Password" forgottenPasswordText="Forgot?" forgottenPasswordLink="#" />
          <SearchInput value={search} onChange={(e) => setSearch(e.target.value)} onClear={() => setSearch('')} />
          <Textarea label="Textarea" showCounter maxLength={200} hint="With counter" />
          <Textarea label="Textarea error" error="Required" />
        </div>
      </Section>

      <Section title="Checkbox / Radio / Switch">
        <Row label="Checkbox">
          <Checkbox label="Checked" checked={checked} onChange={(e) => setChecked(e.target.checked)} />
          <Checkbox label="Indeterminate" indeterminate />
          <Checkbox label="Disabled" disabled />
          <Checkbox label="Error" error="Required" />
        </Row>
        <Row label="Radio">
          <RadioGroup label="Group" value={radio} onChange={setRadio}>
            <Radio value="a" label="Option A" />
            <Radio value="b" label="Option B" />
            <Radio value="c" label="Disabled" disabled />
          </RadioGroup>
        </Row>
        <Row label="Switch">
          <Switch label="On/off" checked={on} onChange={(e) => setOn(e.target.checked)} />
          <Switch label="Disabled" disabled />
        </Row>
      </Section>

      <Section title="Stepper / Select / DatePicker">
        <div className="grid gap-4 md:grid-cols-2">
          <Stepper label="Travellers" value={qty} onChange={setQty} min={1} max={10} />
          <Stepper label="Error" value={qty} onChange={setQty} error="Too many" />
          <Select label="City" placeholder="Choose city" options={options} value={city} onChange={(e) => setCity(e.target.value)} />
          <DatePicker label="Date" value={date} onValueChange={setDate} />
        </div>
      </Section>

      <Section title="Field parts">
        <FieldLabel label="Label" optional />
        <FieldHint message="Hint text" />
        <FieldHint message="Success text" variant="success" />
        <FieldError message="Error text" />
      </Section>
    </>
  )
}
