export type AchievementCategory = 'post' | 'route' | 'comment' | 'like' | 'exp' | 'other'
export type AchievementGlyph =
  | 'pencil' | 'book' | 'camera' | 'nib'
  | 'signpost' | 'route' | 'map' | 'rosette'
  | 'bubble' | 'bubbles' | 'megaphone'
  | 'heart' | 'thumb' | 'flame' | 'star'
  | 'sprout' | 'trend' | 'suitcase' | 'globe' | 'trophy'
  | 'award'

export type AchievementArt = { category: AchievementCategory; glyph: AchievementGlyph }

// Seeded achievements (backend V26) have ids 00000000-0000-4000-b000-0000000000NN, NN = 01..20.
// Every one has its own glyph; the category only tints the disc.
const BY_NUMBER: Record<number, AchievementArt> = {
  1: { category: 'post', glyph: 'pencil' },
  2: { category: 'post', glyph: 'book' },
  3: { category: 'post', glyph: 'camera' },
  4: { category: 'post', glyph: 'nib' },
  5: { category: 'route', glyph: 'signpost' },
  6: { category: 'route', glyph: 'route' },
  7: { category: 'route', glyph: 'map' },
  8: { category: 'route', glyph: 'rosette' },
  9: { category: 'comment', glyph: 'bubble' },
  10: { category: 'comment', glyph: 'bubbles' },
  11: { category: 'comment', glyph: 'megaphone' },
  12: { category: 'like', glyph: 'heart' },
  13: { category: 'like', glyph: 'thumb' },
  14: { category: 'like', glyph: 'flame' },
  15: { category: 'like', glyph: 'star' },
  16: { category: 'exp', glyph: 'sprout' },
  17: { category: 'exp', glyph: 'trend' },
  18: { category: 'exp', glyph: 'suitcase' },
  19: { category: 'exp', glyph: 'globe' },
  20: { category: 'exp', glyph: 'trophy' },
}

const SEED_ID = /^00000000-0000-4000-b000-0000000000(\d{2})$/

const FALLBACK: AchievementArt = { category: 'other', glyph: 'award' }

// Art for an achievement id; achievements created later get a neutral award medal
export function achievementArt(id: string): AchievementArt {
  const match = SEED_ID.exec(id)
  return (match && BY_NUMBER[Number(match[1])]) || FALLBACK
}

export type AchievementTier = 1 | 2 | 3 | 4

// Backend level (1..4) clamped to a medal tier
export function achievementTier(level: number | null | undefined): AchievementTier {
  return Math.min(4, Math.max(1, Math.round(level ?? 1))) as AchievementTier
}
