import type { RankLevel } from '@/shared/ui/RankChip'

// UserBriefDto of the backend
export type UserBrief = {
  id: string
  firstName: string | null
  lastName: string | null
  nickname: string
  avatar: string | null
  rankId: string | null
}

// PostResponseDto from the backend (GET /api/post, /api/post/{id}).
// NOT IN BACKEND YET: likes, comments and saves, so those fields are optional and absent in real responses.
export type PostResponse = {
  id: string
  user: UserBrief
  countryId: string
  cityId: string
  content: string | null
  imgUrls: string[]
  imgThumbUrls: string[]
  sharedCount: number
  exp: number
  createdAt: string
  updatedAt: string
  likesCount?: number
  commentsCount?: number
  likedByMe?: boolean
  savedByMe?: boolean
}

// UI models built from PostResponse (see lib/toPostDto.ts)
export type PostImage = {
  id: string
  url: string
  // Small version for lists, when the backend provides one
  thumbUrl?: string
  alt: string | null
  width?: number
  height?: number
}

export type PostAuthor = {
  id: string
  username: string
  displayName: string | null
  avatarUrl: string | null
  rank: { level: RankLevel }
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

// NOT IN BACKEND YET: there is no comments endpoint, the shape is an assumption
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
