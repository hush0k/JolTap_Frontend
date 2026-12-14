import { levelOfRank, type RankScale } from '@/shared/lib/rankScale'
import type { UserBriefDto } from '@/shared/api'
import type { PostAuthor, PostDto, PostResponse } from '../model/types'

export function toPostAuthor(user: UserBriefDto, scale: RankScale): PostAuthor {
  const displayName = [user.firstName, user.lastName].filter(Boolean).join(' ')
  return {
    id: user.id,
    username: user.nickname,
    displayName: displayName || null,
    avatarUrl: user.avatar,
    // A post author always shows a rank chip: the lowest one until the rank is known
    rank: { level: levelOfRank(user.rankId, scale) ?? 1 },
  }
}

// `location` is the city name resolved separately (the post only has ids)
export function toPostDto(post: PostResponse, scale: RankScale, location: string | null): PostDto {
  return {
    id: post.id,
    author: toPostAuthor(post.user, scale),
    text: post.content,
    images: post.imgUrls.map((url, index) => ({
      id: `${post.id}-${index}`,
      url,
      thumbUrl: post.imgThumbUrls[index],
      alt: null,
    })),
    location,
    createdAt: post.createdAt,
    likesCount: post.likesCount ?? 0,
    commentsCount: post.commentsCount ?? 0,
    likedByMe: post.likedByMe ?? false,
    savedByMe: post.savedByMe ?? false,
  }
}
