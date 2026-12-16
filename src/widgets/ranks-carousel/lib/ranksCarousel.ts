import { MAX_RANK_LEVEL, type RankScale } from '@/shared/lib/rankScale'
import type { RankShieldLevel, RankShieldState } from '@/shared/ui/RankShield'

export type RankStep = { level: RankShieldLevel; threshold: number }

// Carousel steps from the backend scale (ordered by points); level = position, as everywhere else
export function buildSteps(scale: RankScale): RankStep[] {
  return scale.slice(0, MAX_RANK_LEVEL).map((r, i) => ({ level: (i + 1) as RankShieldLevel, threshold: r.exp }))
}

// current = 0 while the user has no rank yet: every rank is still locked
export function stateOf(level: number, current: number): RankShieldState {
  return level === current ? 'current' : level < current ? 'open' : 'locked'
}

// Next carousel position, stopping at both ends
export function moveIndex(index: number, delta: number, count: number): number {
  return Math.min(count - 1, Math.max(0, index + delta))
}
