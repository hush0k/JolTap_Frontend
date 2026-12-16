import { http, HttpResponse } from 'msw'
import { env } from '@/shared/config'

const base = env.apiRootUrl

// The real backend answers with PostSaveStateDto; the client does not read it
export const savePostHandlers = [
  http.put(`${base}/post/:id/save`, () => new HttpResponse(null, { status: 204 })),
  http.delete(`${base}/post/:id/save`, () => new HttpResponse(null, { status: 204 })),
]
