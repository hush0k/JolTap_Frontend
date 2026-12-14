import { apiClient, getCityName } from '@/shared/api'
import type { PageResponse } from '@/shared/api'
import { env } from '@/shared/config'
import { toRouteDto, type RouteContext } from '../lib/toRouteDto'
import type {
  ApartmentResponse, FoodResponse, OtherResponse, RouteMediaResponse, RouteParts, RouteResponse,
  RouteSummaryDto, TicketResponse, TransportationResponse,
} from '../model/types'

export type GetRoutesParams = {
  page?: number
  size?: number
}

// What mapping a route needs besides the backend data; the city name is resolved per route
export type RoutesContext = Omit<RouteContext, 'region'> & { language: string }

const root = { baseURL: env.apiRootUrl }
const defaultContext: RoutesContext = {
  scale: [],
  language: 'ru',
  categoryNames: { lodging: 'Lodging', transport: 'Transport', food: 'Food', tickets: 'Tickets', other: 'Other' },
}

const list = async <T>(routeId: string, path: string): Promise<T[]> =>
  (await apiClient.get<T[]>(`/routes/${encodeURIComponent(routeId)}/${path}`, root)).data

// The backend keeps photos and every kind of expense on its own endpoint: one request each
async function getRouteParts(routeId: string): Promise<RouteParts> {
  const [media, apartments, foods, transportations, tickets, others] = await Promise.all([
    list<RouteMediaResponse>(routeId, 'media'),
    list<ApartmentResponse>(routeId, 'apartments'),
    list<FoodResponse>(routeId, 'foods'),
    list<TransportationResponse>(routeId, 'transportations'),
    list<TicketResponse>(routeId, 'tickets'),
    list<OtherResponse>(routeId, 'others'),
  ])
  return { media, apartments, foods, transportations, tickets, others }
}

async function toDto(route: RouteResponse, { language, ...context }: RoutesContext): Promise<RouteSummaryDto> {
  const [parts, region] = await Promise.all([
    getRouteParts(route.id),
    route.cityId ? getCityName(route.cityId, language) : null,
  ])
  return toRouteDto(route, parts, { ...context, region })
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
