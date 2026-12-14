import { QueryClient } from '@tanstack/react-query'
import { http, HttpResponse } from 'msw'
import { createMemoryRouter } from 'react-router'
import { afterEach, describe, expect, it } from 'vitest'
import { apiClient, onSessionExpired, tokenStorage } from '@/shared/api'
import { server } from '@/shared/api/mocks/server'
import { watchSession } from './watchSession'

const unauthorized = http.get('*/api/v1/secret', () => new HttpResponse(null, { status: 401 }))

afterEach(() => {
  onSessionExpired(null)
  tokenStorage.clear()
})

function setup(path: string) {
  const router = createMemoryRouter([{ path: '*', element: null }], { initialEntries: [path] })
  const queryClient = new QueryClient()
  queryClient.setQueryData(['user'], 'old')
  // watchSession expects the browser router; the memory one has the same navigate and state
  watchSession(router as never, queryClient)
  return { router, queryClient }
}

describe('watchSession', () => {
  it('signs out and goes to /login when the refresh token is rejected', async () => {
    server.use(unauthorized, http.post('*/api/v1/auth/refresh', () => new HttpResponse(null, { status: 401 })))
    tokenStorage.set({ accessToken: 'a', refreshToken: 'r' })
    const { router, queryClient } = setup('/friends?x=1')

    await expect(apiClient.get('/secret')).rejects.toThrow()

    expect(tokenStorage.hasSession()).toBe(false)
    expect(router.state.location.pathname).toBe('/login')
    expect(router.state.location.state).toEqual({ from: '/friends?x=1' })
    expect(queryClient.getQueryData(['user'])).toBeUndefined()
  })

  it('stays on the page when it is already login', async () => {
    server.use(unauthorized)
    const { router } = setup('/login')

    await expect(apiClient.get('/secret')).rejects.toThrow()

    expect(router.state.location.pathname).toBe('/login')
  })
})
