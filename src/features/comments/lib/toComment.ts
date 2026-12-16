import { levelOfRank, type RankScale } from '@/shared/lib/rankScale'
import type { CommentDto, CommentResponse } from '../model/types'

// "Madina K." — first name and the initial of the last name, the nickname when there is no name
function shortName({ firstName, lastName, nickname }: CommentResponse['user']): string {
  const initial = lastName?.trim().charAt(0)
  const name = [firstName?.trim(), initial ? `${initial.toUpperCase()}.` : null].filter(Boolean).join(' ')
  return name || nickname
}

export function toComment(comment: CommentResponse, scale: RankScale): CommentDto {
  return {
    id: comment.id,
    author: {
      id: comment.user.id,
      displayName: shortName(comment.user),
      avatarUrl: comment.user.avatar,
      // Same rule as for post authors: the lowest rank until the rank is known
      rankLevel: levelOfRank(comment.user.rankId, scale) ?? 1,
    },
    text: comment.content,
    repliesCount: comment.repliesCount,
    likesCount: comment.likesCount,
    likedByMe: comment.likedByMe,
    createdAt: comment.createdAt,
  }
}
