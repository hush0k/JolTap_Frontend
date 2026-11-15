import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createInstance } from 'i18next'
import { useState } from 'react'
import { I18nextProvider, initReactI18next } from 'react-i18next'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { datePickerLocales } from '@/shared/ui/DatePicker'
import { registerLocales } from '../locales'
import { emptyProfile, type ProfileData } from '../model/types'
import { ProfileStep } from './ProfileStep'

// Список стран и городов нужен только для Select; в этих тестах он не важен
vi.mock('../model/useLocations', () => ({
  useCountries: () => ({ status: 'success', data: [] }),
  useCities: () => ({ status: 'idle', data: [] }),
}))

const i18n = createInstance()
void i18n.use(initReactI18next).init({
  lng: 'ru',
  resources: {
    ru: {
      register: registerLocales.ru,
      datePicker: datePickerLocales.ru,
      common: { field: { optional: 'необязательно', clear: 'Очистить', showPassword: 'Показать пароль', hidePassword: 'Скрыть пароль' } },
    },
  },
  interpolation: { escapeValue: false },
})

function Controlled({ initial = emptyProfile, onNext = vi.fn(), takenField = null }: {
  initial?: ProfileData
  onNext?: () => void
  takenField?: 'email' | 'nickname' | null
}) {
  const [value, setValue] = useState(initial)
  return <ProfileStep value={value} onChange={setValue} onNext={onNext} takenField={takenField} />
}

const renderStep = (ui: React.ReactElement) => render(<I18nextProvider i18n={i18n}>{ui}</I18nextProvider>)

const submit = () => userEvent.click(screen.getByRole('button', { name: 'Далее' }))

describe('ProfileStep', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('asks for an email before going on', async () => {
    const onNext = vi.fn()
    renderStep(<Controlled onNext={onNext} />)
    await submit()
    expect(screen.getByText('Введи email')).toBeInTheDocument()
    expect(onNext).not.toHaveBeenCalled()
  })

  it('rejects an email with a typo', async () => {
    const onNext = vi.fn()
    renderStep(<Controlled onNext={onNext} />)
    await userEvent.type(screen.getByLabelText(/^Email/), 'user@example')
    await submit()
    expect(screen.getByText('Похоже, в email опечатка')).toBeInTheDocument()
    expect(onNext).not.toHaveBeenCalled()
  })

  it('clears the email error when the user edits the email', async () => {
    renderStep(<Controlled />)
    await submit()
    expect(screen.getByText('Введи email')).toBeInTheDocument()
    await userEvent.type(screen.getByLabelText(/^Email/), 'a')
    expect(screen.queryByText('Введи email')).not.toBeInTheDocument()
  })

  it('rejects a birth date that does not exist', async () => {
    const onNext = vi.fn()
    renderStep(<Controlled initial={{ ...emptyProfile, email: 'user@example.com', birthDate: '31.02.2000' }} onNext={onNext} />)
    await submit()
    expect(screen.getByText('Проверь дату — такой не бывает')).toBeInTheDocument()
    expect(onNext).not.toHaveBeenCalled()
  })

  it('rejects a too short first name', async () => {
    const onNext = vi.fn()
    renderStep(<Controlled initial={{ ...emptyProfile, email: 'user@example.com' }} onNext={onNext} />)
    await userEvent.type(screen.getByLabelText('Имя'), 'A')
    await submit()
    expect(screen.getByText('Минимум 2 символа')).toBeInTheDocument()
    expect(onNext).not.toHaveBeenCalled()
  })

  it('normalizes the nickname: drops @ and spaces and lowercases', async () => {
    renderStep(<Controlled />)
    await userEvent.type(screen.getByLabelText('Никнейм'), '@Aknur Travel')
    expect(screen.getByLabelText('Никнейм')).toHaveValue('aknurtravel')
  })

  it('shows the email taken message when the server rejected it', () => {
    renderStep(<Controlled takenField="email" />)
    expect(screen.getByText('Этот email уже зарегистрирован — войди или укажи другой')).toBeInTheDocument()
  })

  it('shows the nickname taken message when the server rejected it', () => {
    renderStep(<Controlled takenField="nickname" />)
    expect(screen.getByText('Этот никнейм уже занят — придумай другой')).toBeInTheDocument()
  })

  it('goes to the next step when the data is valid', async () => {
    const onNext = vi.fn()
    renderStep(<Controlled initial={{ ...emptyProfile, email: 'user@example.com' }} onNext={onNext} />)
    await submit()
    expect(onNext).toHaveBeenCalledTimes(1)
  })

  it('allows today as the birth date in the local time zone', async () => {
    // 20:30 UTC: в UTC+5 (например, Алматы) уже 17 ноября, а в UTC всё ещё 16
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2026-11-16T20:30:00Z'))
    const localToday = new Date()
    const label = new Intl.DateTimeFormat('ru', { dateStyle: 'long' }).format(localToday)

    renderStep(<Controlled />)
    await userEvent.click(screen.getByRole('button', { name: 'Открыть календарь' }))
    expect(screen.getByRole('button', { name: label })).toBeEnabled()
  })
})
