import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { MemoryRouter, useLocation } from 'react-router'
import { expect, it } from 'vitest'
import { tokenStorage } from '@/shared/api'
import { server } from '@/shared/api/mocks/server'
import { renderWithI18n } from '@/shared/lib/testing'
import { mobileTopBarLocales } from '../locales'
import { MobileTopBar } from './MobileTopBar'

function Where() {
  return <p data-testid="where">{useLocation().pathname}</p>
}

it('the log out button ends the session and opens the login page', async () => {
  server.use(http.post('*/auth/logout', () => new HttpResponse(null, { status: 204 })))
  tokenStorage.set({ accessToken: 'a', refreshToken: 'r' })
  renderWithI18n(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={['/routes']}>
        <MobileTopBar />
        <Where />
      </MemoryRouter>
    </QueryClientProvider>,
    { mobileTopBar: mobileTopBarLocales.en },
  )

  await userEvent.click(screen.getByRole('button', { name: 'Log out' }))
  expect(tokenStorage.hasSession()).toBe(false)
  expect(screen.getByTestId('where')).toHaveTextContent('/login')
})
