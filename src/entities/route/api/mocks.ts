import { http, HttpResponse } from 'msw'
import type { PageResponse } from '@/shared/api'
import { env } from '@/shared/config'
import { routeFixtures } from './fixtures'
import type { RouteSummaryDto } from '../model/types'

const base = env.apiUrl

export const routeHandlers = [
  http.get(`${base}/routes`, ({ request }) => {
    const url = new URL(request.url)
    const page = Number(url.searchParams.get('page') ?? 0)
    const size = Number(url.searchParams.get('size') ?? 5)
    const body: PageResponse<RouteSummaryDto> = {
      content: routeFixtures.slice(page * size, page * size + size),
      page,
      size,
      totalElements: routeFixtures.length,
      totalPages: Math.ceil(routeFixtures.length / size),
    }
    return HttpResponse.json(body)
  }),
]
