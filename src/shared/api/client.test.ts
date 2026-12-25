import { http, HttpResponse } from 'msw'
import { expect, test } from 'vitest'
import { apiClient } from './client'
import { server } from './mocks/server'
import { tokenStorage } from './tokenStorage'

test('keeps the session when the refresh request fails without a network', async () => {
  server.use(
    http.get('*/api/v1/anything', () => new HttpResponse(null, { status: 401 })),
    http.post('*/api/v1/auth/refresh', () => HttpResponse.error()),
  )
  tokenStorage.set({ accessToken: 'a', refreshToken: 'r' })
  await expect(apiClient.get('/anything')).rejects.toThrow()
  expect(tokenStorage.getRefresh()).toBe('r')
  tokenStorage.clear()
})
