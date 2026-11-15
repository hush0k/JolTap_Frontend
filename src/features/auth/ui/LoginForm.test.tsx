import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createInstance } from 'i18next'
import { I18nextProvider, initReactI18next } from 'react-i18next'
import { MemoryRouter, Route, Routes } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { authLocales } from '../locales'
import { login, LoginError } from '../api/login'
import { LoginForm } from './LoginForm'

vi.mock('../api/login', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../api/login')>()),
  login: vi.fn(),
}))

const i18n = createInstance()
void i18n.use(initReactI18next).init({
  lng: 'ru',
  resources: { ru: { auth: authLocales.ru } },
  interpolation: { escapeValue: false },
})

function renderForm(props: Parameters<typeof LoginForm>[0] = {}) {
  return render(
    <I18nextProvider i18n={i18n}>
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route path="/login" element={<LoginForm {...props} />} />
          <Route path="/" element={<p>home</p>} />
        </Routes>
      </MemoryRouter>
    </I18nextProvider>,
  )
}

async function fillAndSubmit() {
  await userEvent.type(screen.getByLabelText('Email'), 'user@example.com')
  await userEvent.type(screen.getByLabelText('Пароль', { selector: 'input' }), 'Secret123!')
  await userEvent.click(screen.getByRole('button', { name: 'Войти' }))
}

describe('LoginForm', () => {
  beforeEach(() => {
    vi.mocked(login).mockReset()
  })

  it('sends credentials and goes to the home page on success', async () => {
    vi.mocked(login).mockResolvedValue(undefined)
    renderForm()
    await fillAndSubmit()
    expect(login).toHaveBeenCalledWith({ email: 'user@example.com', password: 'Secret123!' })
    expect(await screen.findByText('home')).toBeInTheDocument()
  })

  it('reports the error kind and stays on the page when login fails', async () => {
    vi.mocked(login).mockRejectedValue(new LoginError('invalidCredentials'))
    const onErrorChange = vi.fn()
    renderForm({ onErrorChange })
    await fillAndSubmit()
    await waitFor(() => expect(onErrorChange).toHaveBeenCalledWith('invalidCredentials'))
    expect(screen.queryByText('home')).not.toBeInTheDocument()
  })

  it('marks fields invalid and clears the error when the user edits', async () => {
    const onErrorChange = vi.fn()
    renderForm({ error: 'invalidCredentials', onErrorChange })
    expect(screen.getByLabelText('Email')).toBeInvalid()
    await userEvent.type(screen.getByLabelText('Email'), 'x')
    expect(onErrorChange).toHaveBeenCalledWith(null)
  })
})
