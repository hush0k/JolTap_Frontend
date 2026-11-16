import type { RankLevel } from '@/shared/ui/RankChip'

// ASSUMPTION: OpenAPI (http://localhost:8084/v3/api-docs) was unavailable,
// so these shapes are not yet verified against the backend contract.
export type PostImage = {
  id: string
  url: string
  alt: string | null
  width?: number
  height?: number
}

export type PostAuthor = {
  id: string
  username: string
  displayName: string | null
  avatarUrl: string | null
  rank: { level: RankLevel; title: string }
}

export type PostDto = {
  id: string
  author: PostAuthor
  text: string | null
  images: PostImage[]
  location: string | null
  // ISO 8601 date-time
  createdAt: string
  likesCount: number
  commentsCount: number
  likedByMe: boolean
  savedByMe: boolean
}

export type FeedTab = 'for-you' | 'nearby' | 'friends'

export type FeedCategory = 'mountains' | 'cities' | 'lakes' | 'hikes' | 'auto'

export const FEED_TABS: readonly FeedTab[] = ['for-you', 'nearby', 'friends']

export const FEED_CATEGORIES: readonly FeedCategory[] = ['mountains', 'cities', 'lakes', 'hikes', 'auto']
