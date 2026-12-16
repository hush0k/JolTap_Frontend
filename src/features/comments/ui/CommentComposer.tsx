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
  // Rejects when the comment was not sent: the text stays in the field
  onSubmit: (text: string) => Promise<void>
  error: boolean
}

export function CommentComposer({ replyTo, onCancelReply, onSubmit, error }: CommentComposerProps) {
  const { t } = useTranslation('comments')
  const { data: me } = useCurrentUser()
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const trimmed = text.trim()

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (!trimmed || sending) return
    setSending(true)
    try {
      await onSubmit(trimmed)
      setText('')
    } catch {
      // The failure is shown through the `error` prop
    } finally {
      setSending(false)
    }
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
          disabled={!trimmed || sending}
          className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-field bg-primary text-on-primary hover:bg-primary/90 disabled:cursor-not-allowed disabled:bg-disabled-bg disabled:text-disabled-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
        >
          <ArrowUp aria-hidden className="size-4" />
        </button>
      </div>
      {error && <p role="alert" className="text-body-sm text-ink-muted">{t('comments.sendError')}</p>}
    </form>
  )
}
