import { useTranslation } from 'react-i18next'
import { Bookmark } from 'lucide-react'
import { useSavePost } from '../api/useSavePost'

type SaveButtonProps = {
  postId: string
  saved: boolean
}

export function SaveButton({ postId, saved }: SaveButtonProps) {
  const { t } = useTranslation('savePost')
  const { mutate } = useSavePost(postId)

  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={t(saved ? 'savePost.unsave' : 'savePost.save')}
      onClick={() => mutate({ save: !saved })}
      className={`inline-flex size-11 items-center justify-center rounded-field transition motion-reduce:transition-none ${
        saved ? 'text-active-ink' : 'text-ink hover:bg-surface-soft'
      }`}
    >
      <Bookmark aria-hidden className={`size-5 ${saved ? 'fill-current' : ''}`} />
    </button>
  )
}
