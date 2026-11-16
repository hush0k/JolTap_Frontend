import { useTranslation } from 'react-i18next'
import { Bookmark } from 'lucide-react'
import { useSavePost } from '../api/useSavePost'

type SaveButtonProps = {
  postId: string
  saved: boolean
}

export function SaveButton({ postId, saved }: SaveButtonProps) {
  const { t } = useTranslation('savePost')
  const { mutate } = useSavePost()

  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={t(saved ? 'savePost.unsave' : 'savePost.save')}
      onClick={() => mutate({ postId, save: !saved })}
      className={`inline-flex h-11 min-w-11 items-center justify-center rounded-pill px-3 transition motion-reduce:transition-none ${
        saved ? 'bg-active-bg text-active-ink' : 'text-ink-muted hover:bg-surface-soft'
      }`}
    >
      <Bookmark aria-hidden className={`size-5 ${saved ? 'fill-current' : ''}`} />
    </button>
  )
}
