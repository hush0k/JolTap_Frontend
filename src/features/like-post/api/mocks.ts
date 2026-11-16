import { http, HttpResponse } from 'msw'
import { env } from '@/shared/config'

const base = env.apiUrl

// ASSUMPTION: endpoints are not verified against OpenAPI
export const likePostHandlers = [
  http.post(`${base}/posts/:id/like`, () => new HttpResponse(null, { status: 204 })),
  http.delete(`${base}/posts/:id/like`, () => new HttpResponse(null, { status: 204 })),
]
