export type RankLevel = 1 | 2 | 3 | 4 | 5

// ASSUMPTION: OpenAPI (http://localhost:8084/v3/api-docs) was unreachable,
// so this shape is not yet verified against the backend contract.
export type RankDto = {
  level: RankLevel
  code: string
  xp: number
  // null on the top level (no next level)
  nextLevelXp: number | null
}
