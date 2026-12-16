import { http, HttpResponse } from 'msw'
import { env } from '@/shared/config'

const base = env.apiRootUrl

// The real backend answers with PostLikeStateDto; the client does not read it
export const likePostHandlers = [
  http.put(`${base}/post/:id/like`, () => new HttpResponse(null, { status: 204 })),
  http.delete(`${base}/post/:id/like`, () => new HttpResponse(null, { status: 204 })),
]
