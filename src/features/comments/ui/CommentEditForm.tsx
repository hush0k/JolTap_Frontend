import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/ui/Button'
import { Textarea } from '@/shared/ui/Textarea'
import { useEditComment } from '../api/useComments'

const MAX_LENGTH = 2000

type CommentEditFormProps = {
  commentId: string
  initialText: string
  onDone: () => void
}

export function CommentEditForm({ commentId, initialText, onDone }: CommentEditFormProps) {
  const { t } = useTranslation('comments')
  const edit = useEditComment(commentId)
  const [text, setText] = useState(initialText)
  const trimmed = text.trim()

  const submit = (event: FormEvent) => {
    event.preventDefault()
    // Nothing changed: just close the form
    if (trimmed === initialText) return onDone()
    edit.mutate(trimmed, { onSuccess: onDone })
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-2">
      <Textarea
        aria-label={t('comments.editLabel')}
        autoFocus
        value={text}
        maxLength={MAX_LENGTH}
        showCounter={false}
        error={edit.isError ? t('comments.editError') : undefined}
        onChange={(e) => setText(e.target.value)}
      />
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={!trimmed} loading={edit.isPending}>
          {t('comments.save')}
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={onDone}>
          {t('comments.cancel')}
        </Button>
      </div>
    </form>
  )
}
