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

// ASSUMPTION: unverified against OpenAPI
export type CommentDto = {
  id: string
  author: PostAuthor
  text: string
  // ISO 8601 date-time
  createdAt: string
}

export const FEED_TABS = ['for-you', 'nearby', 'friends'] as const

export const FEED_CATEGORIES = ['mountains', 'cities', 'lakes', 'hikes', 'auto'] as const

export type FeedTab = (typeof FEED_TABS)[number]

export type FeedCategory = (typeof FEED_CATEGORIES)[number]
