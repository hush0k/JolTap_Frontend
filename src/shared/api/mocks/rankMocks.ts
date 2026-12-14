import { http, HttpResponse } from 'msw'
import { env } from '@/shared/config'
import type { RankResponse } from '@/shared/lib/rankScale'

export const rankResponseFixtures: RankResponse[] = [0, 200, 500, 1000, 2000].map((exp, i) => ({
  id: `rank-${i + 1}`,
  exp,
  image: null,
}))

export const rankHandlers = [
  http.get(`${env.apiRootUrl}/ranks`, () =>
    HttpResponse.json({
      content: rankResponseFixtures,
      page: 0,
      size: 100,
      totalElements: rankResponseFixtures.length,
      totalPages: 1,
    }),
  ),
]
