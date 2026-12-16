import { http, HttpResponse } from 'msw'
import { env } from '@/shared/config'

const base = env.apiRootUrl
const page = <T,>(content: T[]) => ({ content, page: 0, size: 50, totalElements: content.length, totalPages: 1 })

export const draftsHandlers = [
  http.get(`${base}/post/drafts`, () =>
    HttpResponse.json(page([{ id: 'draft-post-1', content: 'Evening at Kolsai lakes', createdAt: '2026-12-15T18:00:00Z', updatedAt: '2026-12-15T18:30:00Z' }])),
  ),
  http.get(`${base}/routes/drafts`, () =>
    HttpResponse.json(page([{ id: 'draft-route-1', name: 'Charyn weekend', createdAt: '2026-12-14T09:00:00Z', updatedAt: '2026-12-14T09:10:00Z' }])),
  ),
]
