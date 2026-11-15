import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createInstance } from 'i18next'
import { useState } from 'react'
import { I18nextProvider, initReactI18next } from 'react-i18next'
import { describe, expect, it, vi } from 'vitest'
import { datePickerLocales } from '../locales'
import { DatePicker } from './DatePicker'

const i18n = createInstance()
void i18n.use(initReactI18next).init({
  lng: 'ru',
  resources: { ru: { datePicker: datePickerLocales.ru } },
  interpolation: { escapeValue: false },
})

const longDate = (year: number, month: number, day: number) =>
  new Intl.DateTimeFormat('ru', { dateStyle: 'long' }).format(new Date(year, month, day))

// Управляемая обёртка: значение живёт в состоянии, как в форме
function Controlled({ initial = '', onValueChange, min, max }: {
  initial?: string
  onValueChange?: (value: string) => void
  min?: string
  max?: string
}) {
  const [value, setValue] = useState(initial)
  return (
    <DatePicker
      label="Дата рождения"
      value={value}
      min={min}
      max={max}
      onValueChange={(next) => {
        setValue(next)
        onValueChange?.(next)
      }}
    />
  )
}

const renderPicker = (ui: React.ReactElement) => render(<I18nextProvider i18n={i18n}>{ui}</I18nextProvider>)

describe('DatePicker', () => {
  it('formats typed digits as ДД.ММ.ГГГГ', async () => {
    renderPicker(<Controlled />)
    await userEvent.type(screen.getByLabelText('Дата рождения'), '17112000')
    expect(screen.getByLabelText('Дата рождения')).toHaveValue('17.11.2000')
  })

  it('opens the calendar from the calendar button', async () => {
    renderPicker(<Controlled initial="10.11.2026" />)
    const toggle = screen.getByRole('button', { name: 'Открыть календарь' })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await userEvent.click(toggle)
    expect(screen.getByRole('dialog', { name: 'Календарь' })).toBeInTheDocument()
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
  })

  it('fills the field with the chosen day after Done and closes the calendar', async () => {
    const onValueChange = vi.fn()
    renderPicker(<Controlled initial="10.11.2026" onValueChange={onValueChange} />)
    await userEvent.click(screen.getByRole('button', { name: 'Открыть календарь' }))
    await userEvent.click(screen.getByRole('button', { name: longDate(2026, 10, 16) }))
    await userEvent.click(screen.getByRole('button', { name: 'Готово' }))
    expect(onValueChange).toHaveBeenLastCalledWith('16.11.2026')
    expect(screen.getByLabelText('Дата рождения')).toHaveValue('16.11.2026')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('closes on Escape and returns focus to the calendar button', async () => {
    renderPicker(<Controlled initial="10.11.2026" />)
    await userEvent.click(screen.getByRole('button', { name: 'Открыть календарь' }))
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Открыть календарь' })).toHaveFocus()
  })

  it('closes when the user clicks outside', async () => {
    renderPicker(<Controlled initial="10.11.2026" />)
    await userEvent.click(screen.getByRole('button', { name: 'Открыть календарь' }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    await userEvent.click(document.body)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('Clear in the calendar empties the value', async () => {
    const onValueChange = vi.fn()
    renderPicker(<Controlled initial="10.11.2026" onValueChange={onValueChange} />)
    await userEvent.click(screen.getByRole('button', { name: 'Открыть календарь' }))
    await userEvent.click(screen.getByRole('button', { name: 'Очистить' }))
    expect(onValueChange).toHaveBeenLastCalledWith('')
    expect(screen.getByLabelText('Дата рождения')).toHaveValue('')
  })

  it('does not let the user pick days after max', async () => {
    renderPicker(<Controlled initial="10.11.2026" max="2026-11-15" />)
    await userEvent.click(screen.getByRole('button', { name: 'Открыть календарь' }))
    expect(screen.getByRole('button', { name: longDate(2026, 10, 15) })).toBeEnabled()
    expect(screen.getByRole('button', { name: longDate(2026, 10, 16) })).toBeDisabled()
  })

  it('does not let the user pick days before min', async () => {
    renderPicker(<Controlled initial="10.11.2026" min="2026-11-12" />)
    await userEvent.click(screen.getByRole('button', { name: 'Открыть календарь' }))
    expect(screen.getByRole('button', { name: longDate(2026, 10, 11) })).toBeDisabled()
    expect(screen.getByRole('button', { name: longDate(2026, 10, 12) })).toBeEnabled()
  })
})
