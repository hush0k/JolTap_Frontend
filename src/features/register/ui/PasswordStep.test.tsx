import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createInstance } from 'i18next'
import { I18nextProvider, initReactI18next } from 'react-i18next'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { registerLocales } from '../locales'
import { RegisterError } from '../api/register'
import { PasswordStep } from './PasswordStep'

const i18n = createInstance()
void i18n.use(initReactI18next).init({
  lng: 'ru',
  resources: { ru: { register: registerLocales.ru, common: {} } },
  interpolation: { escapeValue: false },
})

const renderStep = (onSubmit = vi.fn().mockResolvedValue(undefined)) => {
  render(
    <I18nextProvider i18n={i18n}>
      <MemoryRouter>
        <PasswordStep onSubmit={onSubmit} />
      </MemoryRouter>
    </I18nextProvider>,
  )
  return { onSubmit }
}

const passwordField = () => screen.getByLabelText(/^Пароль/, { selector: 'input' })
const confirmField = () => screen.getByLabelText(/^Повтори пароль/, { selector: 'input' })
const submitButton = () => screen.getByRole('button', { name: 'Создать аккаунт' })

describe('PasswordStep', () => {
  it('keeps the submit button disabled until the password is valid and repeated', async () => {
    renderStep()
    expect(submitButton()).toBeDisabled()
    await userEvent.type(passwordField(), 'Secret123!')
    expect(submitButton()).toBeDisabled()
    await userEvent.type(confirmField(), 'Secret123!')
    expect(submitButton()).toBeEnabled()
  })

  it('does not show a mismatch while the repeat is still shorter than the password', async () => {
    renderStep()
    await userEvent.type(passwordField(), 'Secret123!')
    await userEvent.type(confirmField(), 'Secr')
    expect(screen.queryByText('Пароли не совпадают')).not.toBeInTheDocument()
  })

  it('shows a mismatch once the full repeat differs from the password', async () => {
    renderStep()
    await userEvent.type(passwordField(), 'Secret123!')
    await userEvent.type(confirmField(), 'Secret123?')
    expect(screen.getByText('Пароли не совпадают')).toBeInTheDocument()
    expect(submitButton()).toBeDisabled()
  })

  it('submits the password when the form is valid', async () => {
    const { onSubmit } = renderStep()
    await userEvent.type(passwordField(), 'Secret123!')
    await userEvent.type(confirmField(), 'Secret123!')
    await userEvent.click(submitButton())
    expect(onSubmit).toHaveBeenCalledWith('Secret123!')
  })

  it('shows the error title for a taken email returned by the server', async () => {
    const onSubmit = vi.fn().mockRejectedValue(new RegisterError('emailTaken'))
    renderStep(onSubmit)
    await userEvent.type(passwordField(), 'Secret123!')
    await userEvent.type(confirmField(), 'Secret123!')
    await userEvent.click(submitButton())
    expect(await screen.findByRole('alert')).toHaveTextContent('Этот email уже занят')
  })

  it('shows the generic error for an unknown failure', async () => {
    const onSubmit = vi.fn().mockRejectedValue(new Error('boom'))
    renderStep(onSubmit)
    await userEvent.type(passwordField(), 'Secret123!')
    await userEvent.type(confirmField(), 'Secret123!')
    await userEvent.click(submitButton())
    expect(await screen.findByRole('alert')).toHaveTextContent('Не получилось создать аккаунт')
  })
})
