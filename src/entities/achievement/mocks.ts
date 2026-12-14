import { http, HttpResponse } from 'msw'
import { env } from '@/shared/config'
import type { UserAchievementResponse } from './model/types'

const root = env.apiRootUrl

const earned = (id: string, name: string, description: string, exp: number, achievedAt: string): UserAchievementResponse => ({
  id: `ua-${id}`,
  userId: 'u1',
  achievement: { id, name, description, level: 1, exp, image: null },
  completedCount: 1,
  isAchieved: true,
  achievedAt,
})

const mine: UserAchievementResponse[] = [
  earned('a1', 'Покоритель города', 'Алматы: отмечено 10 мест из 10. Рамка профиля стала золотой.', 200, '2026-09-12T10:00:00Z'),
  earned('a2', 'Первый маршрут', 'Опубликован первый маршрут.', 100, '2026-03-02T10:00:00Z'),
]

const page = <T>(content: T[], size: number) => ({
  content, page: 0, size, totalElements: content.length, totalPages: Math.ceil(content.length / size),
})

// Separate entry point so msw stays out of the production bundle.
export const achievementHandlers = [
  http.get(`${root}/user-achievements`, () => HttpResponse.json(page(mine, 100))),
  http.get(`${root}/achievements`, () => HttpResponse.json({ ...page([], 1), totalElements: 18 })),
]
