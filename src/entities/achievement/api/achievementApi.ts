import { apiClient, fetchAllPages } from '@/shared/api'
import { env } from '@/shared/config'
import type { AchievementDto, UserAchievementResponse } from '../model/types'

const root = { baseURL: env.apiRootUrl }

// Only earned achievements with a date, newest first
export function toAchievements(list: UserAchievementResponse[]): AchievementDto[] {
  return list
    .flatMap(({ achievement, isAchieved, achievedAt }) =>
      isAchieved && achievedAt
        ? [{
            id: achievement.id,
            name: achievement.name,
            description: achievement.description,
            exp: achievement.exp ?? 0,
            level: achievement.level,
            image: achievement.image,
            achievedAt,
          }]
        : [],
    )
    .sort((a, b) => Date.parse(b.achievedAt) - Date.parse(a.achievedAt))
}

export const getUserAchievements = () => fetchAllPages<UserAchievementResponse>('/user-achievements', root)

// All achievements that exist: only the total is needed
export async function getAchievementsTotal(): Promise<number> {
  const { data } = await apiClient.get<{ totalElements: number }>('/achievements', { ...root, params: { size: 1 } })
  return data.totalElements
}
