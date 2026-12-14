import { useQuery } from '@tanstack/react-query'
import { getAchievementsTotal, getUserAchievements, toAchievements } from './achievementApi'

export const achievementKeys = {
  mine: ['achievement', 'mine'] as const,
  total: ['achievement', 'total'] as const,
}

// Earned achievements of the current user, newest first
export const useAchievements = () =>
  useQuery({ queryKey: achievementKeys.mine, queryFn: getUserAchievements, select: toAchievements })

export const useAchievementsTotal = () => useQuery({ queryKey: achievementKeys.total, queryFn: getAchievementsTotal })
