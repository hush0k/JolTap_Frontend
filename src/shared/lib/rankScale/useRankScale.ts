import { useQuery } from '@tanstack/react-query'
import { getRankScale } from './getRanks'

export const rankKeys = { scale: ['rank', 'scale'] as const }

// Ranks rarely change: load once per day
export function useRankScale() {
  return useQuery({
    queryKey: rankKeys.scale,
    queryFn: ({ signal }) => getRankScale(signal),
    staleTime: 24 * 60 * 60 * 1000,
  })
}
