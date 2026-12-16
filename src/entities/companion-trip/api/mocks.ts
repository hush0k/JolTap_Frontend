import { http, HttpResponse } from 'msw'
import type { PageResponse } from '@/shared/api'
import { env } from '@/shared/config'
import type { JoinRequestResponse, TripResponse } from '../model/types'

const author = (id: string, firstName: string, lastName: string, nickname: string) => ({
  id,
  firstName,
  lastName,
  nickname,
  avatar: null,
  rankId: null,
})

const daysAgo = (d: number) => new Date(Date.now() - d * 86_400_000).toISOString()

export const tripFixtures: TripResponse[] = [
  {
    id: 'trip-1',
    user: author('u-daniyar', 'Данияр', 'С.', 'daniyar'),
    originLat: 43.24,
    originLng: 76.89,
    originName: 'Алматы',
    destination: 'Каракол',
    startDate: '2026-12-12',
    endDate: '2026-12-16',
    durationDays: 5,
    peopleCount: 4,
    acceptedCount: 2,
    transportType: 'PERSONAL_CAR',
    myRequestStatus: null,
    description: 'Едем на машине из Алматы через Кеген, три ночи в гестхаусе у озера, один день на лыжах и горячие источники Алтын-Арашан.',
    status: 'OPEN',
    requestedByMe: false,
    distanceKm: null,
    createdAt: daysAgo(1),
  },
  {
    id: 'trip-2',
    user: author('u-aigerim', 'Айгерим', 'К.', 'aigerim'),
    originLat: 43.24,
    originLng: 76.89,
    originName: 'Алматы',
    destination: 'Чарын',
    startDate: '2026-12-20',
    endDate: '2026-12-21',
    durationDays: 2,
    peopleCount: 3,
    acceptedCount: 2,
    transportType: 'PERSONAL_CAR',
    myRequestStatus: 'PENDING',
    description: 'Выходные в каньоне: Долина замков, ночёвка в палатках, закат на смотровой. Выезд из Алматы в субботу утром.',
    status: 'OPEN',
    requestedByMe: true,
    distanceKm: null,
    createdAt: daysAgo(2),
  },
  {
    id: 'trip-3',
    user: author('u-me', 'Акнур', 'Толымбек', 'aknur.travels'),
    originLat: 43.65,
    originLng: 51.16,
    originName: 'Актау',
    destination: 'Бозжыра',
    startDate: '2027-01-15',
    endDate: '2027-01-19',
    durationDays: 5,
    peopleCount: 3,
    acceptedCount: 0,
    transportType: 'PLANE',
    myRequestStatus: null,
    description: null,
    status: 'OPEN',
    requestedByMe: false,
    distanceKm: null,
    createdAt: daysAgo(3),
  },
]

export const requestFixtures: JoinRequestResponse[] = [
  {
    id: 'req-1', tripId: 'trip-3', tripDestination: 'Бозжыра',
    requester: author('u-bota', 'Бота', 'Р.', 'bota'),
    contact: '@bota_r', message: 'Давно хотела туда поехать', seen: false, status: 'PENDING',
    createdAt: daysAgo(1), decidedAt: null,
  },
  {
    id: 'req-2', tripId: 'trip-2', tripDestination: 'Чарын',
    requester: author('u-me', 'Акнур', 'Толымбек', 'aknur.travels'),
    contact: '+7 700 000 00 00', message: null, seen: true, status: 'PENDING',
    createdAt: daysAgo(1), decidedAt: null,
  },
]

const root = env.apiRootUrl

function pageOf<T>(content: T[], url: string): PageResponse<T> {
  const params = new URL(url).searchParams
  const index = Number(params.get('page') ?? 0)
  const size = Number(params.get('size') ?? 10)
  return {
    content: content.slice(index * size, index * size + size),
    page: index,
    size,
    totalElements: content.length,
    totalPages: Math.ceil(content.length / size),
  }
}

export const tripHandlers = [
  http.get(`${root}/companion/requests/unseen`, () =>
    HttpResponse.json(requestFixtures.filter((r) => !r.seen && r.requester.id !== 'u-me')),
  ),
  http.post(`${root}/companion/requests/seen`, async ({ request }) => {
    const ids = (await request.json()) as string[]
    requestFixtures.forEach((r) => { if (ids.includes(r.id)) r.seen = true })
    return new HttpResponse(null, { status: 200 })
  }),
  http.post(`${root}/companion/trips/:tripId/close`, ({ params }) => {
    const trip = tripFixtures.find((t) => t.id === params.tripId)
    if (!trip) return HttpResponse.json({ message: 'Trip not found' }, { status: 404 })
    trip.status = 'CLOSED'
    return new HttpResponse(null, { status: 200 })
  }),
  http.get(`${root}/companion/requests/my`, ({ request }) =>
    HttpResponse.json(pageOf(requestFixtures.filter((r) => r.requester.id === 'u-me'), request.url)),
  ),
  http.get(`${root}/companion/trips/:tripId/requests`, ({ params, request }) =>
    HttpResponse.json(pageOf(requestFixtures.filter((r) => r.tripId === params.tripId), request.url)),
  ),
  http.post(`${root}/companion/requests/:requestId/:decision`, ({ params }) => {
    const found = requestFixtures.find((r) => r.id === params.requestId)
    if (!found || (params.decision !== 'accept' && params.decision !== 'reject')) {
      return HttpResponse.json({ message: 'Request not found' }, { status: 404 })
    }
    found.status = params.decision === 'accept' ? 'ACCEPTED' : 'REJECTED'
    const trip = tripFixtures.find((t) => t.id === found.tripId)
    if (trip && found.status === 'ACCEPTED') trip.acceptedCount += 1
    return new HttpResponse(null, { status: 200 })
  }),
  // Before :tripId, otherwise "my" would be read as an id
  http.get(`${root}/companion/trips/my`, ({ request }) =>
    HttpResponse.json(pageOf(tripFixtures.filter((trip) => trip.user.id === 'u-me'), request.url)),
  ),
  http.get(`${root}/companion/trips`, ({ request }) => {
    const destination = new URL(request.url).searchParams.get('destination')?.toLowerCase()
    const found = destination
      ? tripFixtures.filter((trip) => trip.destination.toLowerCase().includes(destination))
      : tripFixtures
    return HttpResponse.json(pageOf(found, request.url))
  }),
  http.get(`${root}/companion/trips/:tripId`, ({ params }) => {
    const trip = tripFixtures.find((item) => item.id === params.tripId)
    if (!trip) return HttpResponse.json({ message: 'Trip not found' }, { status: 404 })
    return HttpResponse.json(trip)
  }),
]
