import { http, HttpResponse } from 'msw'
import type { UserDto } from '../model/types'

export const userFixtures: UserDto[] = [
  {
    id: 'u1',
    username: 'aigerim',
    displayName: 'Aigerim Sadykova',
    avatarUrl: 'https://picsum.photos/id/64/200/200',
    rank: { level: 4, title: 'Explorer' },
    followersCount: 1280,
    followingCount: 143,
    routesCount: 36,
  },
  {
    id: 'u2',
    username: 'nomad_dan',
    displayName: null,
    avatarUrl: null,
    rank: { level: 1, title: 'Newcomer' },
    followersCount: 0,
    followingCount: 12,
    routesCount: 0,
  },
  {
    id: 'u3',
    username: 'tengri',
    displayName: 'Tengri Travel',
    avatarUrl: null,
    rank: { level: 5, title: 'Legend' },
    followersCount: 25400,
    followingCount: 58,
    routesCount: 214,
  },
]

// User without a rank (fresh account); kept out of userFixtures
export const ranklessUserFixture: UserDto = {
  id: 'u4',
  username: 'new_traveler',
  displayName: 'New Traveler',
  avatarUrl: null,
  rank: null,
  followersCount: 0,
  followingCount: 0,
  routesCount: 0,
}

const allUsers: UserDto[] = [...userFixtures, ranklessUserFixture]

// The signed-in user served by GET /users/me
export const currentUserFixture: UserDto = userFixtures[0]

export const userHandlers = [
  // Must come before '/users/:id', otherwise "me" is treated as an id
  http.get('*/users/me', () => HttpResponse.json(currentUserFixture)),
  http.get('*/users/:id', ({ params }) => {
    const user = allUsers.find((u) => u.id === params.id)
    if (!user) return HttpResponse.json({ message: 'User not found' }, { status: 404 })
    return HttpResponse.json(user)
  }),
]
