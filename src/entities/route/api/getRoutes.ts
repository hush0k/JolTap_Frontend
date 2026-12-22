import { apiClient, getCityName } from '@/shared/api'
import type { PageResponse } from '@/shared/api'
import { env } from '@/shared/config'
import { toRouteDto, type RouteContext } from '../lib/toRouteDto'
import { toBudget, type BudgetCategoryId } from '../lib/routeBudget'
import type {
  ApartmentResponse, FoodResponse, OtherResponse, RouteBudget, RouteMediaResponse, RouteResponse,
  RouteSummaryDto, TicketResponse, TransportationResponse,
} from '../model/types'

export type GetRoutesParams = {
  page?: number
  size?: number
}

// What mapping a route needs besides the backend data; the city name is resolved per route
export type RoutesContext = Omit<RouteContext, 'region'> & { language: string }

const root = { baseURL: env.apiRootUrl }
const defaultContext: RoutesContext = { scale: [], language: 'ru' }

const list = async <T>(routeId: string, path: string): Promise<T[]> =>
  (await apiClient.get<T[]>(`/routes/${encodeURIComponent(routeId)}/${path}`, root)).data

// The backend keeps every kind of expense on its own endpoint: one request each, so the list does not load them
export async function getRouteBudget(
  routeId: string,
  people: number,
  names: Record<BudgetCategoryId, string>,
): Promise<RouteBudget | null> {
  const [apartments, foods, transportations, tickets, others] = await Promise.all([
    list<ApartmentResponse>(routeId, 'apartments'),
    list<FoodResponse>(routeId, 'foods'),
    list<TransportationResponse>(routeId, 'transportations'),
    list<TicketResponse>(routeId, 'tickets'),
    list<OtherResponse>(routeId, 'others'),
  ])
  return toBudget({ media: [], apartments, foods, transportations, tickets, others }, people, names)
}

async function toDto(route: RouteResponse, { language, ...context }: RoutesContext): Promise<RouteSummaryDto> {
  const [media, region] = await Promise.all([
    list<RouteMediaResponse>(route.id, 'media'),
    route.cityId ? getCityName(route.cityId, language) : null,
  ])
  return toRouteDto(route, media, { ...context, region })
}

export async function getRoutes(
  { page = 0, size = 5 }: GetRoutesParams = {},
  context: RoutesContext = defaultContext,
): Promise<PageResponse<RouteSummaryDto>> {
  const { data } = await apiClient.get<PageResponse<RouteResponse>>('/routes', {
    ...root,
    params: { page, size, sort: 'createdAt,desc' },
  })
  return { ...data, content: await Promise.all(data.content.map((route) => toDto(route, context))) }
}

// One route (GET /api/routes/{id}), for a shared link
export async function getRoute(routeId: string, context: RoutesContext = defaultContext): Promise<RouteSummaryDto> {
  const { data } = await apiClient.get<RouteResponse>(`/routes/${encodeURIComponent(routeId)}`, root)
  return toDto(data, context)
}

// Routes of one user (GET /api/routes/user/{id}); the first 30 are enough for a profile
export async function getUserRoutes(
  userId: string,
  context: RoutesContext = defaultContext,
): Promise<RouteSummaryDto[]> {
  const { data } = await apiClient.get<PageResponse<RouteResponse>>(`/routes/user/${encodeURIComponent(userId)}`, {
    ...root,
    params: { page: 0, size: 30, sort: 'createdAt,desc' },
  })
  return Promise.all(data.content.map((route) => toDto(route, context)))
}
