import { http, HttpResponse } from 'msw'
import { env } from '@/shared/config'
import { buildRankScale } from '@/shared/lib/rankScale'
import { rankHandlers, rankResponseFixtures } from '@/shared/api/mocks/rankMocks'
import { toUserDto } from '../lib/toUserDto'
import type { ProfileEventDto, ProfileExtraDto, ProfileOverviewDto, UserCounts, UserDto, UserResponse } from '../model/types'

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
  http.get(`${root}/users/:id/overview-extra`, () =>
    HttpResponse.json({
      countries: [
        { code: 'KZ', name: 'Казахстан' }, { code: 'KG', name: 'Кыргызстан' }, { code: 'UZ', name: 'Узбекистан' },
        { code: 'GE', name: 'Грузия' }, { code: 'TR', name: 'Турция' }, { code: 'AM', name: 'Армения' }, { code: 'AZ', name: 'Азербайджан' },
      ],
      countriesTotal: 195,
      kmTotal: 4820,
      daysTotal: 63,
      routesTotal: 12,
      activity: [
        { year: 2026, daysByMonth: [2, 0, 4, 6, 9, 12, 8, 10, 7, 3, 2, 0] },
        { year: 2025, daysByMonth: [0, 1, 0, 3, 5, 8, 11, 9, 4, 2, 0, 1] },
      ],
      likesReceived: 2400,
    } satisfies ProfileOverviewDto),
  ),
  http.get(`${root}/users/:id/events-extra`, () =>
    HttpResponse.json([
      { id: 'e1', type: 'rating', date: '2026-10-05T10:00:00Z', title: '14 место в рейтинге Алматы', text: 'Итоги месяца: ты вошёл в топ-20 города. Награда начислена автоматически.', points: 150 },
      { id: 'e2', type: 'rank', date: '2026-06-20T10:00:00Z', title: 'Новый ранг: Исследователь', text: 'Уровень 3 из 5. Дальше — «Гид», до него 180 очков.', points: null },
    ] satisfies ProfileEventDto[]),
  ),
  http.get(`${root}/followers/:id`, ({ params }) =>
    HttpResponse.json({ followersList: page(counts[params.id as string]?.followersCount ?? 0) }),
  ),
  http.get(`${root}/followers/:id/following`, ({ params }) =>
    HttpResponse.json({ followingList: page(counts[params.id as string]?.followingCount ?? 0) }),
  ),
  http.get(`${root}/routes/user/:id`, ({ params }) =>
    HttpResponse.json(page(counts[params.id as string]?.routesCount ?? 0)),
  ),
]
