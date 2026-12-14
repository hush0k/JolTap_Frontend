import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterAll, afterEach, beforeAll, beforeEach } from 'vitest'
import { setMockSession } from '@/shared/api'
import { server } from '@/shared/api/mocks/server'

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))

// Signed in as the first mock user (the backend has no GET /users/me, the id is in the token)
beforeEach(() => setMockSession('u1'))

afterEach(() => {
  cleanup()
  server.resetHandlers()
})

afterAll(() => server.close())
