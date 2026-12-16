import type { AchievementDto } from '@/entities/achievement'
import type { ProfileEventDto } from '@/entities/user'

export type TimelineItem = {
  id: string
  kind: 'rating' | 'achievement' | 'rank'
  date: string
  title: string
  text: string | null
  points: number | null
  image?: string | null
  // Set for achievements: drives the medal art
  achievement?: { id: string; level: number | null }
}

// Earned achievements and the rating / rank events in one list, newest first
export function buildTimeline(achievements: AchievementDto[], events: ProfileEventDto[]): TimelineItem[] {
  return [
    ...achievements.map((a): TimelineItem => ({
      id: `a-${a.id}`, kind: 'achievement', date: a.achievedAt, title: a.name, text: a.description, points: a.exp || null, image: a.image,
      achievement: { id: a.id, level: a.level },
    })),
    ...events.map((e): TimelineItem => ({
      id: `e-${e.id}`, kind: e.type, date: e.date, title: e.title, text: e.text, points: e.points,
    })),
  ].sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
}
