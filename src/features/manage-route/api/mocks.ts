import { http, HttpResponse } from 'msw'
import { env } from '@/shared/config'

const base = env.apiRootUrl

// The client does not read the answers, so empty ones are enough
export const manageRouteHandlers = [
  http.patch(`${base}/routes/:id`, () => HttpResponse.json({})),
  http.delete(`${base}/routes/:id`, () => new HttpResponse(null, { status: 204 })),
]
