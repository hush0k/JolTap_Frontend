import type { UserBriefDto } from '@/shared/api'
import type { RankLevel } from '@/shared/ui/RankChip'

// CommentResponseDto from the backend (GET /api/post/{id}/comments, /api/route/{id}/comments, /api/comment/{id}/replies)
export type CommentResponse = {
  id: string
  clientId: string | null
  // Set for comments on a post, null on a route
  postId: string | null
  // Set for comments on a route, null on a post
  routeId: string | null
  // Top-level comment this one replies to; null for top-level comments
  parentId: string | null
  user: UserBriefDto
  content: string
  repliesCount: number
  likesCount: number
  likedByMe: boolean
  createdAt: string
  updatedAt: string
}

// CommentLikeStateDto (PUT/DELETE /api/comment/{id}/like)
export type CommentLikeState = { commentId: string; liked: boolean; likesCount: number }

// UI model built from CommentResponse (see lib/toComment.ts)
export type CommentDto = {
  id: string
  author: { id: string; displayName: string; avatarUrl: string | null; rankLevel: RankLevel }
  text: string
  repliesCount: number
  likesCount: number
  likedByMe: boolean
  // ISO 8601 date-time
  createdAt: string
}

export type CommentTarget = { kind: 'post' | 'route'; id: string }

export const COMMENT_SORTS = ['recent', 'popular'] as const
export type CommentSort = (typeof COMMENT_SORTS)[number]
