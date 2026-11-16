// Progress to the next level as a whole-or-fractional percent in 0..100.
// No next level (null) means the top rank: 100.
export function rankProgress(xp: number, nextLevelXp: number | null): number {
  if (nextLevelXp === null) return 100
  if (!(nextLevelXp > 0) || !Number.isFinite(xp)) return 0
  return Math.min(100, Math.max(0, (xp / nextLevelXp) * 100))
}
