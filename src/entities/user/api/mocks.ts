import { http, HttpResponse } from 'msw'
import { env } from '@/shared/config'
import { buildRankScale } from '@/shared/lib/rankScale'
import { rankHandlers, rankResponseFixtures } from '@/shared/api/mocks/rankMocks'
import { toUserDto } from '../lib/toUserDto'
import type { ProfileEventDto, ProfileExtraDto, UserCounts, UserDto, UserResponse } from '../model/types'

const user = (id: string, nickname: string, firstName: string | null, rankIndex: number | null, exp: number) => ({
  id, nickname, firstName, lastName: null, dateOfBirth: null,
  avatar: id === 'u1' ? 'https://picsum.photos/id/64/200/200' : null,
  countryId: null, cityId: null, language: 'ru',
  rankId: rankIndex === null ? null : rankResponseFixtures[rankIndex].id,
  exp, createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z',
}) satisfies UserResponse

// What the backend returns (GET /api/users/{id})
export const userResponses: UserResponse[] = [
  { ...user('u1', 'aigerim', 'Aigerim', 3, 1280), lastName: 'Sadykova' },
  user('u2', 'nomad_dan', null, 0, 40),
  user('u3', 'tengri', 'Tengri Travel', 4, 5000),
  // Fresh account without a rank
  user('u4', 'new_traveler', 'New Traveler', null, 0),
]

const counts: Record<string, UserCounts> = {
  u1: { followersCount: 1280, followingCount: 143, routesCount: 36 },
  u2: { followersCount: 0, followingCount: 12, routesCount: 0 },
  u3: { followersCount: 25400, followingCount: 58, routesCount: 214 },
  u4: { followersCount: 0, followingCount: 0, routesCount: 0 },
}

const scale = buildRankScale(rankResponseFixtures)
const toDto = (u: UserResponse): UserDto => toUserDto(u, counts[u.id], scale)

// The same users as the UI model sees them
export const userFixtures: UserDto[] = userResponses.slice(0, 3).map(toDto)
export const ranklessUserFixture: UserDto = toDto(userResponses[3])
// The signed-in user (the id in the mock access token, see setMockSession)
export const currentUserFixture: UserDto = userFixtures[0]

// Users the signed-in mock user (u1) followed during this session
const followed = new Set<string>()

const page = (total: number) => ({ content: [], page: 0, size: 1, totalElements: total, totalPages: total })
const root = env.apiRootUrl

export const userHandlers = [
  // The user hooks need the rank scale to resolve the rank level
  ...rankHandlers,
  http.get(`${root}/users/:id`, ({ params }) => {
    const found = userResponses.find((u) => u.id === params.id)
    if (!found) return HttpResponse.json({ message: 'User not found' }, { status: 404 })
    return HttpResponse.json(found)
  }),
  http.get(`${root}/users/:id/profile-extra`, () =>
    HttpResponse.json({
      bio: 'Собираю маршруты по горам и озёрам. Люблю походы на выходные и рассветы на перевалах.',
      ratingPlace: 12,
      archetype: { name: 'Первопроходец', hint: 'Любит новые маршруты' },
      savedCount: 48,
    } satisfies ProfileExtraDto),
  ),
  http.get(`${root}/users/:id/events-extra`, () =>
    HttpResponse.json([
      { id: 'e1', type: 'rating', date: '2026-10-05T10:00:00Z', title: '14 место в рейтинге Алматы', text: 'Итоги месяца: ты вошёл в топ-20 города. Награда начислена автоматически.', points: 150 },
      { id: 'e2', type: 'rank', date: '2026-06-20T10:00:00Z', title: 'Новый ранг: Исследователь', text: 'Уровень 3 из 5. Дальше — «Гид», до него 180 очков.', points: null },
    ] satisfies ProfileEventDto[]),
  ),
  http.get(`${root}/followers/:id`, ({ params }) =>
    HttpResponse.json({
      followersList: page((counts[params.id as string]?.followersCount ?? 0) + (followed.has(params.id as string) ? 1 : 0)),
    }),
  ),
  http.get(`${root}/followers/:id/following`, ({ params }) => {
    const mine = params.id === 'u1'
    const total = (counts[params.id as string]?.followingCount ?? 0) + (mine ? followed.size : 0)
    return HttpResponse.json({
      followingList: { ...page(total), content: mine ? [...followed].map((id) => ({ id })) : [] },
    })
  }),
  http.post(`${root}/followers`, async ({ request }) => {
    const { followingId } = (await request.json()) as { followerId: string; followingId: string }
    if (followed.has(followingId)) return HttpResponse.json({ message: 'Already following' }, { status: 409 })
    followed.add(followingId)
    return HttpResponse.json({}, { status: 201 })
  }),
  http.get(`${root}/routes/user/:id`, ({ params }) =>
    HttpResponse.json(page(counts[params.id as string]?.routesCount ?? 0)),
  ),
]
