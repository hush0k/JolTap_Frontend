import type { RankLevel } from '@/shared/ui/RankChip'

// RankResponseDto from the backend (GET /api/ranks). Names come from i18n by level,
// the backend translations and image are not used.
export type RankResponse = {
  id: string
  // Points needed to reach this rank
  exp: number | null
  image: string | null
}

// Ranks ordered by the points they require; level = position in this list.
export type RankScale = { id: string; exp: number }[]

// The backend has 6 ranks (V23__seed_ranks)
export const MAX_RANK_LEVEL = 6

export function buildRankScale(ranks: RankResponse[]): RankScale {
  return ranks
    .map((r) => ({ id: r.id, exp: r.exp ?? 0 }))
    .sort((a, b) => a.exp - b.exp)
}

// null when the user has no rank yet or the id is unknown
export function levelOfRank(rankId: string | null | undefined, scale: RankScale): RankLevel | null {
  const index = scale.findIndex((r) => r.id === rankId)
  return index < 0 ? null : (Math.min(index + 1, MAX_RANK_LEVEL) as RankLevel)
}

// Points toward the next rank; undefined at the top rank or without a rank
export function pointsToNextRank(
  exp: number,
  rankId: string | null | undefined,
  scale: RankScale,
): { points: number; nextLevelPoints: number } | undefined {
  const next = scale[scale.findIndex((r) => r.id === rankId) + 1]
  if (!rankId || !next) return undefined
  return { points: exp, nextLevelPoints: next.exp }
}
