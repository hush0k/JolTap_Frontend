import { MAX_LEVEL, RANK_LEVELS, RANK_THRESHOLDS, type RankLevel, type RankState } from '../model/ranks'

// Highest rank whose threshold the points reach
export function levelOfPoints(points: number): RankLevel {
  return [...RANK_LEVELS].reverse().find((l) => points >= RANK_THRESHOLDS[l]) ?? 1
}

export function stateOf(level: RankLevel, current: RankLevel): RankState {
  return level === current ? 'current' : level < current ? 'open' : 'locked'
}

// Next carousel position, stopping at both ends
export function moveIndex(index: number, delta: number): number {
  return Math.min(MAX_LEVEL - 1, Math.max(0, index + delta))
}
