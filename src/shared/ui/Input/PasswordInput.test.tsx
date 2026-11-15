import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createInstance } from 'i18next'
import { useState } from 'react'
import { I18nextProvider, initReactI18next } from 'react-i18next'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { commonLocales } from '@/shared/config'
import { PasswordInput } from './PasswordInput'

const i18n = createInstance()
void i18n.use(initReactI18next).init({
  lng: 'en',
  resources: { en: { common: commonLocales.en } },
  interpolation: { escapeValue: false },
})

const setup = () =>
  render(
    <I18nextProvider i18n={i18n}>
      <MemoryRouter>
        <PasswordInput label="Password" forgottenPasswordText="Forgot?" forgottenPasswordLink="/forgot" />
      </MemoryRouter>
    </I18nextProvider>,
  )

describe('PasswordInput', () => {
  it('toggles type and aria-pressed with the eye button', async () => {
    setup()
    const field = screen.getByLabelText('Password')
    expect(field).toHaveAttribute('type', 'password')
    const toggle = screen.getByRole('button', { name: 'Show password' })
    expect(toggle).toHaveAttribute('aria-pressed', 'false')
    await userEvent.click(toggle)
    expect(field).toHaveAttribute('type', 'text')
    expect(screen.getByRole('button', { name: 'Hide password' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('keeps the typed value when the password is shown and hidden again', async () => {
    setup()
    const field = screen.getByLabelText('Password')
    await userEvent.type(field, 'Secret123!')
    await userEvent.click(screen.getByRole('button', { name: 'Show password' }))
    expect(screen.getByLabelText('Password')).toHaveValue('Secret123!')
    await userEvent.click(screen.getByRole('button', { name: 'Hide password' }))
    expect(screen.getByLabelText('Password')).toHaveValue('Secret123!')
  })

  it('does not submit the surrounding form when the eye button is clicked', async () => {
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault())
    render(
      <I18nextProvider i18n={i18n}>
        <MemoryRouter>
          <form onSubmit={onSubmit}>
            <PasswordInput label="Password" />
          </form>
        </MemoryRouter>
      </I18nextProvider>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Show password' }))
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('disables the eye button together with the field', () => {
    render(
      <I18nextProvider i18n={i18n}>
        <MemoryRouter>
          <PasswordInput label="Password" disabled />
        </MemoryRouter>
      </I18nextProvider>,
    )
    expect(screen.getByLabelText('Password')).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Show password' })).toBeDisabled()
  })

  it('renders the forgot password link', () => {
    setup()
    expect(screen.getByRole('link', { name: 'Forgot?' })).toHaveAttribute('href', '/forgot')
  })

  it('renders no link when no forgot password link is given', () => {
    render(
      <I18nextProvider i18n={i18n}>
        <MemoryRouter>
          <PasswordInput label="Password" />
        </MemoryRouter>
      </I18nextProvider>,
    )
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })

  it('works as a controlled field', async () => {
    function Wrapper() {
      const [value, setValue] = useState('')
      return <PasswordInput label="Password" value={value} onChange={(e) => setValue(e.target.value)} />
    }
    render(
      <I18nextProvider i18n={i18n}>
        <MemoryRouter>
          <Wrapper />
        </MemoryRouter>
      </I18nextProvider>,
    )
    await userEvent.type(screen.getByLabelText('Password'), 'abc')
    expect(screen.getByLabelText('Password')).toHaveValue('abc')
  })
})
