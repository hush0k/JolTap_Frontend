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
  const { mutate } = useLikePost()

  return (
    <button
      type="button"
      aria-pressed={liked}
      aria-label={`${t(liked ? 'likePost.unlike' : 'likePost.like')}, ${t('likePost.count', { count: likesCount })}`}
      onClick={() => mutate({ postId, like: !liked })}
      className={`inline-flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-pill px-3 text-body-sm font-semibold transition motion-reduce:transition-none ${
        liked ? 'bg-like-bg text-like' : 'text-ink-muted hover:bg-surface-soft'
      }`}
    >
      <Heart aria-hidden className={`size-5 ${liked ? 'fill-current' : ''}`} />
      <span aria-hidden className="font-mono text-num">
        {likesCount}
      </span>
    </button>
  )
}
