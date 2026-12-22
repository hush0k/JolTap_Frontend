import { http, HttpResponse } from 'msw'
import { env } from '@/shared/config'

const base = env.apiRootUrl

// The client does not read the answers, so empty ones are enough
export const accountSettingsHandlers = [
  http.patch(`${base}/users/:id`, () => HttpResponse.json({})),
  http.delete(`${base}/users/:id`, () => new HttpResponse(null, { status: 204 })),
]
