import { useTranslation } from 'react-i18next'
import { Heart } from 'lucide-react'
import { useLikePost } from '../api/useLikePost'

type LikeButtonProps = {
  postId: string
  liked: boolean
  likesCount: number
}

export function LikeButton({ postId, liked, likesCount }: LikeButtonProps) {
  const { t } = useTranslation('likePost')
  const { mutate } = useLikePost(postId)

  return (
    <button
      type="button"
      aria-pressed={liked}
      aria-label={`${t(liked ? 'likePost.unlike' : 'likePost.like')}, ${t('likePost.count', { count: likesCount })}`}
      onClick={() => mutate({ like: !liked })}
      className={`inline-flex size-11 items-center justify-center rounded-field transition hover:bg-surface-soft motion-reduce:transition-none ${
        liked ? 'text-like' : 'text-ink'
      }`}
    >
      <Heart aria-hidden strokeWidth={1.8} className={`size-[26px] ${liked ? 'fill-current' : ''}`} />
    </button>
  )
}
