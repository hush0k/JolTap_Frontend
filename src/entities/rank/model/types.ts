import type { RankLevel } from '@/shared/ui/RankChip'

export type { RankLevel }

// UI model (not a backend DTO)
export type RankDto = {
  level: RankLevel
  code: string
  xp: number
  // null on the top level (no next level)
  nextLevelXp: number | null
}
