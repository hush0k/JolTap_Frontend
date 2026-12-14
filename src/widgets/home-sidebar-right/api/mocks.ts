import { http, HttpResponse } from 'msw'
import { userResponses } from '@/entities/user/mocks'
import { env } from '@/shared/config'

// The user list the blocks are built from (GET /api/users); popular routes reuse the /routes mock of entities/route
export const homeSidebarRightHandlers = [
  http.get(`${env.apiRootUrl}/users`, ({ request }) => {
    const url = new URL(request.url)
    const size = Number(url.searchParams.get('size') ?? 10)
    const byExp = url.searchParams.get('sort')?.startsWith('exp')
    const users = byExp ? [...userResponses].sort((a, b) => b.exp - a.exp) : userResponses
    return HttpResponse.json({
      content: users.slice(0, size),
      page: 0,
      size,
      totalElements: users.length,
      totalPages: Math.ceil(users.length / size),
    })
  }),
]
