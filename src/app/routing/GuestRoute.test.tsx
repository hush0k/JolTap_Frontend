import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { beforeEach, expect, it } from 'vitest'
import { tokenStorage } from '@/shared/api'
import { GuestRoute } from './GuestRoute'

// The test setup starts every test with a mock session
beforeEach(() => tokenStorage.clear())

const renderAt = () =>
  render(
    <RouterProvider
      router={createMemoryRouter(
        [
          { path: '/', element: <p>home</p> },
          { element: <GuestRoute />, children: [{ path: '/login', element: <p>login form</p> }] },
        ],
        { initialEntries: ['/login'] },
      )}
    />,
  )

it('shows the login page to a visitor without a session', () => {
  renderAt()
  expect(screen.getByText('login form')).toBeInTheDocument()
})

it('sends a signed-in visitor to the home page', () => {
  tokenStorage.set({ accessToken: 'a', refreshToken: 'r' })
  renderAt()
  expect(screen.getByText('home')).toBeInTheDocument()
})
