import { http, HttpResponse } from 'msw'
import type { PageResponse } from '@/shared/api'
import { env } from '@/shared/config'
import type { JoinRequestResponse, TripResponse } from '../model/types'

type Brief = TripResponse['user']

const person = (id: string, firstName: string, lastName: string, nickname: string): Brief => ({
  id, firstName, lastName, nickname, avatar: null, rankId: null,
})

const daysAgo = (d: number) => new Date(Date.now() - d * 86_400_000).toISOString()

// Fields every trip has; fixtures and the create handler spread it and override what differs
export const tripDefaults: Omit<TripResponse, 'id' | 'user' | 'destination' | 'startDate' | 'endDate' | 'durationDays'> = {
  originLat: 43.24, originLng: 76.89, originName: 'Алматы', peopleCount: 3, acceptedCount: 0,
  transportType: 'PERSONAL_CAR', transportTypes: ['PERSONAL_CAR'], description: null, status: 'OPEN',
  requestedByMe: false, myRequestStatus: null, distanceKm: null, createdAt: daysAgo(1),
  countryId: 'c-kz', budgetPerPerson: null, tags: [], acceptedMembers: [], mutualFriendsCount: 0,
  joinPolicy: 'ALL', routeId: null, plan: [],
}

const me = person('u-me', 'Акнур', 'Толымбек', 'aknur.travels')

export const tripFixtures: TripResponse[] = [
  {
    ...tripDefaults, id: 'trip-1', user: person('u-daniyar', 'Данияр', 'С.', 'daniyar'),
    destination: 'Каракол', startDate: '2026-12-12', endDate: '2026-12-16', durationDays: 5,
    peopleCount: 4, acceptedCount: 2, transportTypes: ['PERSONAL_CAR'], tags: ['HIKING', 'MOUNTAINS', 'BUDGET'],
    budgetPerPerson: 45_000, countryId: 'c-kg', mutualFriendsCount: 3, createdAt: daysAgo(1),
    acceptedMembers: [person('u-m', 'Мадина', 'Е.', 'madina'), person('u-i', 'Ильяс', 'К.', 'ilyas')],
    description: 'Едем на машине из Алматы через Кеген, три ночи в гестхаусе у озера, один день на лыжах и горячие источники Алтын-Арашан. Выезд рано утром, на границе проводим около часа.',
    plan: [
      { order: 1, title: 'Алматы · выезд в 6:00' }, { order: 2, title: 'Кеген и граница Кармакчи' },
      { order: 3, title: 'Каракол · гестхаус' }, { order: 4, title: 'Алтын-Арашан · источники' },
      { order: 5, title: 'Обратно через Чолпон-Ату' },
    ],
  },
  {
    ...tripDefaults, id: 'trip-2', user: person('u-aigerim', 'Айгерим', 'К.', 'aigerim'),
    destination: 'Чарын', originName: 'Алматы', startDate: '2026-12-20', endDate: '2026-12-21', durationDays: 2,
    peopleCount: 3, acceptedCount: 2, transportTypes: ['PERSONAL_CAR'], tags: ['MOUNTAINS', 'CAMPING', 'BUDGET'],
    budgetPerPerson: 15_000, countryId: 'c-kz', mutualFriendsCount: 5, myRequestStatus: 'ACCEPTED', requestedByMe: true,
    acceptedMembers: [person('u-a', 'Асем', 'Т.', 'asem'), me], createdAt: daysAgo(2),
    description: 'Выходные в каньоне: Долина замков, ночёвка в палатках, закат на смотровой. Выезд из Алматы в субботу утром.',
  },
  {
    ...tripDefaults, id: 'trip-3', user: me, destination: 'Бозжыра', originName: 'Актау',
    startDate: '2027-01-15', endDate: '2027-01-19', durationDays: 5, peopleCount: 3, acceptedCount: 0,
    transportTypes: ['PLANE'], tags: ['ADVENTURE'], budgetPerPerson: 60_000, countryId: 'c-kz', createdAt: daysAgo(3),
  },
  {
    ...tripDefaults, id: 'trip-4', user: person('u-nika', 'Ника', 'Г.', 'nika'), destination: 'Тбилиси', originName: 'Алматы',
    startDate: '2027-03-10', endDate: '2027-03-17', durationDays: 8, peopleCount: 2, acceptedCount: 2,
    transportTypes: ['PLANE'], tags: ['CITY', 'CULTURE', 'FOOD'], budgetPerPerson: 140_000, countryId: 'c-ge',
    myRequestStatus: 'PENDING', requestedByMe: true, createdAt: daysAgo(5),
    description: 'Неделя в Тбилиси: старый город, хинкали, однодневная поездка в Казбеги.',
  },
]

export const requestFixtures: JoinRequestResponse[] = [
  {
    id: 'req-1', tripId: 'trip-3', tripDestination: 'Бозжыра', tripStartDate: '2027-01-15', tripEndDate: '2027-01-19',
    requester: person('u-bota', 'Бота', 'Р.', 'bota'), contact: '@bota_r', message: 'Давно хотела туда поехать',
    seen: false, status: 'PENDING', createdAt: daysAgo(1), decidedAt: null,
  },
  {
    id: 'req-2', tripId: 'trip-4', tripDestination: 'Тбилиси', tripStartDate: '2027-03-10', tripEndDate: '2027-03-17',
    requester: me, contact: '+7 700 000 00 00', message: null, seen: true, status: 'PENDING', createdAt: daysAgo(1), decidedAt: null,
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

// Mirrors the backend filters closely enough for the UI to be tried out
function filtered(url: string, ignoreCountry = false): TripResponse[] {
  const q = new URL(url).searchParams
  const all = (name: string) => q.getAll(name).flatMap((value) => value.split(','))
  const destination = q.get('destination')?.toLowerCase()
  const countries = ignoreCountry ? [] : all('countryId')
  const tags = all('tags')
  const transports = all('transportTypes')
  const min = q.has('budgetMin') ? Number(q.get('budgetMin')) : null
  const max = q.has('budgetMax') ? Number(q.get('budgetMax')) : null
  const seats = Math.max(q.get('hasFreeSeats') === 'true' ? 1 : 0, Number(q.get('minFreeSeats') ?? 0))
  return tripFixtures.filter((trip) => {
    if (q.get('mine') === 'true' && trip.user.id !== 'u-me') return false
    if (destination && !`${trip.destination} ${trip.originName ?? ''}`.toLowerCase().includes(destination)) return false
    if (countries.length && !countries.includes(trip.countryId ?? '')) return false
    if (q.get('dateFrom') && trip.endDate < (q.get('dateFrom') as string)) return false
    if (q.get('dateTo') && trip.startDate > (q.get('dateTo') as string)) return false
    if (min !== null && (trip.budgetPerPerson ?? 0) < min) return false
    if (max !== null && (trip.budgetPerPerson ?? 0) > max) return false
    if (seats && trip.peopleCount - trip.acceptedCount < seats) return false
    if (tags.length && !tags.some((tag) => (trip.tags ?? []).includes(tag as never))) return false
    if (transports.length && !transports.some((type) => (trip.transportTypes ?? []).includes(type as never))) return false
    return true
  })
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
  http.delete(`${root}/companion/trips/:tripId/requests/my`, ({ params }) => {
    const index = requestFixtures.findIndex((r) => r.tripId === params.tripId && r.requester.id === 'u-me')
    if (index >= 0) requestFixtures.splice(index, 1)
    const trip = tripFixtures.find((t) => t.id === params.tripId)
    if (trip) { trip.requestedByMe = false; trip.myRequestStatus = null }
    return new HttpResponse(null, { status: 200 })
  }),
  http.get(`${root}/companion/trips/facets`, ({ request }) => {
    const counts = new Map<string, number>()
    filtered(request.url, true).forEach((trip) => counts.set(trip.countryId ?? '', (counts.get(trip.countryId ?? '') ?? 0) + 1))
    return HttpResponse.json([...counts].map(([countryId, count]) => ({ countryId, count })))
  }),
  http.get(`${root}/companion/destinations/popular`, () => {
    const counts = new Map<string, number>()
    tripFixtures.forEach((trip) => counts.set(trip.destination, (counts.get(trip.destination) ?? 0) + 1))
    return HttpResponse.json([...counts].map(([destination, count]) => ({ destination, count })).sort((a, b) => b.count - a.count))
  }),
  // Before :tripId, otherwise "my" would be read as an id
  http.get(`${root}/companion/trips/my`, ({ request }) =>
    HttpResponse.json(pageOf(tripFixtures.filter((trip) => trip.user.id === 'u-me'), request.url)),
  ),
  http.get(`${root}/companion/trips`, ({ request }) => {
    const sort = new URL(request.url).searchParams.get('sort') ?? 'createdAt,desc'
    const list = [...filtered(request.url)]
    if (sort.startsWith('startDate')) list.sort((a, b) => a.startDate.localeCompare(b.startDate))
    else if (sort.startsWith('budgetPerPerson')) list.sort((a, b) => (a.budgetPerPerson ?? 0) - (b.budgetPerPerson ?? 0))
    else list.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    return HttpResponse.json(pageOf(list, request.url))
  }),
  http.get(`${root}/companion/trips/:tripId`, ({ params }) => {
    const trip = tripFixtures.find((item) => item.id === params.tripId)
    if (!trip) return HttpResponse.json({ message: 'Trip not found' }, { status: 404 })
    return HttpResponse.json(trip)
  }),
]
