import { http, HttpResponse } from 'msw'
import { env } from '@/shared/config'
import type { UserAchievementResponse } from './model/types'

const root = env.apiRootUrl

const seedId = (n: number) => `00000000-0000-4000-b000-${String(n).padStart(12, '0')}`

const earned = (n: number, level: number, name: string, description: string, exp: number, achievedAt: string): UserAchievementResponse => ({
  id: `ua-${n}`,
  userId: 'u1',
  achievement: { id: seedId(n), name, description, level, exp, image: null },
  completedCount: 1,
  isAchieved: true,
  achievedAt,
})

const mine: UserAchievementResponse[] = [
  earned(7, 3, 'Картограф', 'Создайте 15 маршрутов', 80, '2026-09-12T10:00:00Z'),
  earned(2, 2, 'Рассказчик', 'Опубликуйте 5 постов', 25, '2026-06-20T10:00:00Z'),
  earned(5, 1, 'Первый маршрут', 'Создайте свой первый маршрут', 20, '2026-03-02T10:00:00Z'),
  earned(19, 4, 'Покоритель мира', 'Заработайте 3100 опыта', 100, '2026-02-11T10:00:00Z'),
]

const page = <T>(content: T[], size: number) => ({
  content, page: 0, size, totalElements: content.length, totalPages: Math.ceil(content.length / size),
})

// Separate entry point so msw stays out of the production bundle.
export const achievementHandlers = [
  http.get(`${root}/user-achievements`, () => HttpResponse.json(page(mine, 100))),
  http.get(`${root}/achievements`, () => HttpResponse.json({ ...page([], 1), totalElements: 20 })),
]
