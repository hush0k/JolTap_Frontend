import { http, HttpResponse } from 'msw'
import { env } from '@/shared/config'
import type { NotificationResponse } from '../model/types'

const ago = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString()
const user = (id: string, firstName: string, lastName: string) => ({
  id, firstName, lastName, nickname: firstName.toLowerCase(), avatar: null, rankId: null,
})

export const notificationFixtures: NotificationResponse[] = [
  { id: 'n1', type: 'FOLLOW', actor: user('u-daniyar', 'Данияр', 'С.'), targetType: 'USER', targetId: 'u-daniyar', refId: null, preview: null, read: false, createdAt: ago(2) },
  { id: 'n2', type: 'JOIN_REQUEST', actor: user('u-timur', 'Тимур', 'Б.'), targetType: 'TRIP', targetId: 'trip-3', refId: 'req-1', preview: 'Бозжыра, 15–19 января', read: false, createdAt: ago(60) },
  { id: 'n3', type: 'COMMENT', actor: user('u-asel', 'Асель', 'Т.'), targetType: 'ROUTE', targetId: 'r1', refId: null, preview: 'Подскажите, где оставляли машину у Кольсая?', read: false, createdAt: ago(120) },
  { id: 'n4', type: 'ACHIEVEMENT', actor: null, targetType: 'ACHIEVEMENT', targetId: 'a1', refId: null, preview: 'Гид', read: false, createdAt: ago(180) },
  { id: 'n5', type: 'POST_LIKE', actor: user('u-erlan', 'Ерлан', 'Ж.'), targetType: 'POST', targetId: 'p1', refId: null, preview: null, read: true, createdAt: ago(60 * 26) },
  { id: 'n6', type: 'JOIN_ACCEPTED', actor: user('u-aigerim', 'Айгерим', 'К.'), targetType: 'TRIP', targetId: 'trip-2', refId: null, preview: 'Чарын', read: true, createdAt: ago(60 * 24 * 4) },
]

const root = env.apiRootUrl

export const notificationHandlers = [
  http.get(`${root}/notifications/unread-count`, () => HttpResponse.json(notificationFixtures.filter((n) => !n.read).length)),
  http.get(`${root}/notifications`, ({ request }) => {
    const params = new URL(request.url).searchParams
    const size = Number(params.get('size') ?? 20)
    const found = notificationFixtures.filter((n) => params.get('unreadOnly') !== 'true' || !n.read)
    return HttpResponse.json({ content: found.slice(0, size), page: 0, size, totalElements: found.length, totalPages: 1 })
  }),
  http.post(`${root}/notifications/read-all`, () => {
    notificationFixtures.forEach((n) => { n.read = true })
    return new HttpResponse(null, { status: 200 })
  }),
  http.post(`${root}/notifications/:id/read`, ({ params }) => {
    const found = notificationFixtures.find((n) => n.id === params.id)
    if (found) found.read = true
    return new HttpResponse(null, { status: 200 })
  }),
]
