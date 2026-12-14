export type RankLevel = 1 | 2 | 3 | 4 | 5

// UI model (not a backend DTO)
export type RankDto = {
  level: RankLevel
  code: string
  xp: number
  // null on the top level (no next level)
  nextLevelXp: number | null
}
