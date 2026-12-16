// UserAchievementResponseDto of the backend (GET /api/user-achievements, the current user)
export type UserAchievementResponse = {
  id: string
  userId: string
  achievement: {
    id: string
    name: string
    description: string | null
    level: number | null
    // Points the achievement gives
    exp: number | null
    image: string | null
  }
  completedCount: number | null
  isAchieved: boolean
  // ISO 8601 date-time
  achievedAt: string | null
}

// UI model of an earned achievement
export type AchievementDto = {
  id: string
  name: string
  description: string | null
  exp: number
  // 1..4, drives the medal metal
  level: number | null
  image: string | null
  achievedAt: string
}
