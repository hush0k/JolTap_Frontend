// ASSUMPTION: unverified. The mockup shows 5 ranks with these thresholds, the backend
// (GET /api/ranks) has 6 with other thresholds, so the screen uses its own scale.
export const RANK_LEVELS = [1, 2, 3, 4, 5] as const
export type RankLevel = (typeof RANK_LEVELS)[number]
export const RANK_THRESHOLDS: Record<RankLevel, number> = { 1: 0, 2: 150, 3: 300, 4: 500, 5: 1000 }
export const MAX_LEVEL = RANK_LEVELS.length
export type RankState = 'current' | 'open' | 'locked'
