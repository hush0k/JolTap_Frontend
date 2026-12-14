import { queryOptions, useQuery } from '@tanstack/react-query'
import { getRankScale } from './getRanks'

// Ranks rarely change: load once per day
export const rankScaleQuery = queryOptions({
  queryKey: ['rank', 'scale'] as const,
  queryFn: ({ signal }) => getRankScale(signal),
  staleTime: 24 * 60 * 60 * 1000,
})

export function useRankScale() {
  return useQuery(rankScaleQuery)
}
