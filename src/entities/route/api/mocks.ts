import { http, HttpResponse } from 'msw'
import type { PageResponse } from '@/shared/api'
import { rankHandlers, rankResponseFixtures } from '@/shared/api/mocks/rankMocks'
import { env } from '@/shared/config'
import { applyRating } from '../lib/applyRating'
import { routeFixtures } from './fixtures'
import type {
  RouteBudgetCategory, RouteBudgetItem, RouteExpenseKind, RouteParts, RouteResponse, RouteSummaryDto,
} from '../model/types'

const root = env.apiRootUrl
const CITY_PREFIX = 'city:'

const ACCOMMODATION: Partial<Record<RouteExpenseKind, string>> = {
  hotel: 'HOTEL', apartment: 'APARTMENT', cottage: 'COTTAGE', hostel: 'HOSTEL', camping: 'CAMPING',
}
const TRANSPORT: Partial<Record<RouteExpenseKind, string>> = {
  car: 'PERSONAL_CAR', rent: 'CAR_RENTAL', taxi: 'TAXI', plane: 'PLANE', train: 'TRAIN', bus: 'INTERCITY_BUS',
}

// Back to what the backend returns: a flat route plus separate lists of photos and expenses
function toRouteResponse(route: RouteSummaryDto): RouteResponse {
  return {
    id: route.id,
    name: route.title,
    user: {
      id: route.author.id,
      nickname: route.author.username,
      firstName: route.author.displayName,
      lastName: null,
      avatar: route.author.avatarUrl,
      rankId: route.author.rank ? rankResponseFixtures[route.author.rank.level - 1].id : null,
    },
    difficulty: route.difficulty.toUpperCase() as RouteResponse['difficulty'],
    countryId: 'country-mock',
    cityId: `${CITY_PREFIX}${route.region}`,
    startedAt: route.dates?.start ?? null,
    endedAt: route.dates?.end ?? null,
    travelersCount: route.participants,
    distanceKilometers: route.distanceKm,
    path: route.stops.map(({ lat, lng }) => ({ lat, lng })),
    description: route.story,
    createdAt: route.createdAt,
    updatedAt: route.createdAt,
    ratingAverage: route.rating?.avg ?? 0,
    ratingsCount: route.rating?.count ?? 0,
    followersCount: route.followersCount,
    savesCount: route.savesCount,
    likesCount: route.likesCount,
    commentsCount: route.commentsCount,
    comments: route.comments,
    likedByMe: route.likedByMe,
    savedByMe: route.savedByMe,
    followedByMe: route.followedByMe,
    myRating: route.myRating,
  }
}

function toParts(route: RouteSummaryDto): RouteParts {
  const currency = route.budget?.currency ?? 'KZT'
  const common = (item: RouteBudgetItem) => ({
    id: item.id,
    routeId: route.id,
    name: item.title,
    website: item.links.find((link) => link.url.startsWith('http'))?.url ?? null,
    phoneNumber: null,
    description: item.lines.join('; ') || null,
    price: item.amount,
    currency,
  })
  const items = (id: string): RouteBudgetItem[] =>
    route.budget?.categories.filter((c: RouteBudgetCategory) => c.id === id).flatMap((c) => c.items) ?? []
  return {
    media: route.photos.map((photo, index) => ({
      id: photo.id, routeId: route.id, fullUrl: photo.url, thumbUrl: photo.url, position: index,
    })),
    apartments: items('lodging').map((i) => ({
      ...common(i), accommodationType: ACCOMMODATION[i.expenseKind] ?? 'HOTEL', mealPlan: null, numberOfNights: null, numberOfGuests: null,
    })),
    transportations: items('transport').map((i) => ({
      ...common(i), transportType: TRANSPORT[i.expenseKind] ?? 'PERSONAL_CAR', fuelType: null, roundTrip: false, distanceKm: null,
    })),
    foods: items('food').map((i) => ({ ...common(i), foodPlaceType: null, food: null, rating: i.rating })),
    tickets: items('tickets').map((i) => ({ ...common(i), quantity: 1, totalPrice: i.amount })),
    others: items('other').map((i) => ({ ...common(i), otherExpenseType: null })),
  }
}

// The same routes as the backend returns them
export const routeResponseFixtures: RouteResponse[] = routeFixtures.map(toRouteResponse)

const partOf = (key: keyof RouteParts) =>
  http.get(`${root}/routes/:id/${key}`, ({ params }) => {
    const route = routeFixtures.find((r) => r.id === params.id)
    return route ? HttpResponse.json(toParts(route)[key]) : HttpResponse.json({ message: 'Route not found' }, { status: 404 })
  })

export const routeHandlers = [
  // The route mapper needs the rank scale
  ...rankHandlers,
  // Routes only know the city id; this serves the name back
  http.get(`${root}/cities/:cityId/translations/:language`, ({ params }) => {
    const name = String(params.cityId).slice(CITY_PREFIX.length)
    return name ? HttpResponse.json({ name }) : HttpResponse.json({ message: 'City not found' }, { status: 404 })
  }),
  http.get(`${root}/routes`, ({ request }) => {
    const url = new URL(request.url)
    const page = Number(url.searchParams.get('page') ?? 0)
    const size = Number(url.searchParams.get('size') ?? 5)
    const body: PageResponse<RouteResponse> = {
      content: routeFixtures.slice(page * size, page * size + size).map(toRouteResponse),
      page,
      size,
      totalElements: routeFixtures.length,
      totalPages: Math.ceil(routeFixtures.length / size),
    }
    return HttpResponse.json(body)
  }),
  http.get(`${root}/routes/:id`, ({ params }) => {
    const route = routeFixtures.find((r) => r.id === params.id)
    return route ? HttpResponse.json(toRouteResponse(route)) : HttpResponse.json({ message: 'Route not found' }, { status: 404 })
  }),
  partOf('media'),
  partOf('apartments'),
  partOf('foods'),
  partOf('transportations'),
  partOf('tickets'),
  partOf('others'),
]

// Routes of a user. Fixture authors are not the mock user, so every fixture counts as theirs.
// Registered before userHandlers, which only serve this path for counters.
export const userRoutesHandlers = [
  http.get(`${root}/routes/user/:id`, ({ request }) => {
    const size = Number(new URL(request.url).searchParams.get('size') ?? 10)
    return HttpResponse.json({
      content: routeFixtures.slice(0, size).map(toRouteResponse),
      page: 0,
      size,
      totalElements: routeFixtures.length,
      totalPages: Math.ceil(routeFixtures.length / size),
    })
  }),
]

// The fixtures are routes the viewer has not rated yet, so a rating is applied on top of them
function ratingAnswer(id: string, rating: number | null) {
  const base = routeFixtures.find((r) => r.id === id)
  if (!base) return HttpResponse.json({ message: 'Route not found' }, { status: 404 })
  const route = applyRating({ ...base, myRating: null }, rating)
  return HttpResponse.json({
    routeId: id,
    average: route.rating?.avg ?? 0,
    ratingsCount: route.rating?.count ?? 0,
    myRating: rating,
  })
}

export const routeRatingHandlers = [
  http.put(`${root}/routes/:id/rating`, async ({ params, request }) => {
    const { rating } = (await request.json()) as { rating: number }
    return ratingAnswer(String(params.id), rating)
  }),
  http.delete(`${root}/routes/:id/rating`, ({ params }) => ratingAnswer(String(params.id), null)),
]
