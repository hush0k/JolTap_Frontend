import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { ArrowUp, X } from 'lucide-react'
import { useCurrentUser } from '@/entities/user'
import { Avatar } from '@/shared/ui/Avatar'
import { fieldStateClasses } from '@/shared/lib'
import type { ReplyTarget } from './CommentItem'

const MAX_LENGTH = 2000

type CommentComposerProps = {
  replyTo: ReplyTarget | null
  onCancelReply: () => void
  // The field is cleared at once; the panel hands the text back through `restoreText` if sending failed
  onSubmit: (text: string) => void
  error: boolean
  // A new object each time sending fails
  restore: { text: string } | null
}

export function CommentComposer({ replyTo, onCancelReply, onSubmit, error, restore }: CommentComposerProps) {
  const { t } = useTranslation('comments')
  const { data: me } = useCurrentUser()
  const [text, setText] = useState('')
  const trimmed = text.trim()

  const [restored, setRestored] = useState(restore)
  if (restore !== restored) {
    setRestored(restore)
    // Keep what the user has typed since, otherwise bring the failed text back
    if (restore) setText((current) => current || restore.text)
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!trimmed) return
    onSubmit(trimmed)
    setText('')
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-2">
      {replyTo && (
        <p className="flex items-center justify-between gap-2 text-body-sm text-ink-muted">
          <span className="truncate">{t('comments.replyingTo', { name: replyTo.name })}</span>
          <button
            type="button"
            aria-label={t('comments.cancelReply')}
            onClick={onCancelReply}
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-field hover:bg-surface-soft focus-visible:outline-2 focus-visible:outline-focus-ring"
          >
            <X aria-hidden className="size-4" />
          </button>
        </p>
      )}
      <div className="flex items-center gap-3">
        <Avatar src={me?.avatarUrl ?? undefined} alt={me?.displayName ?? ''} size={32} />
        <input
          aria-label={t('comments.placeholder')}
          placeholder={t('comments.placeholder')}
          value={text}
          maxLength={MAX_LENGTH}
          onChange={(e) => setText(e.target.value)}
          className={`h-10 min-w-0 flex-1 rounded-sm border px-3 text-body-sm placeholder:text-ink-muted ${fieldStateClasses('default')}`}
        />
        <button
          type="submit"
          aria-label={t('comments.send')}
          disabled={!trimmed}
          className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-field bg-primary text-on-primary hover:bg-primary/90 disabled:cursor-not-allowed disabled:bg-disabled-bg disabled:text-disabled-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
        >
          <ArrowUp aria-hidden className="size-4" />
        </button>
      </div>
      {error && <p role="alert" className="text-body-sm text-ink-muted">{t('comments.sendError')}</p>}
    </form>
  )
}
