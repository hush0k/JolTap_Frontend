import { useTranslation } from 'react-i18next'
import { Alert } from '@/shared/ui/Alert'
import { Button } from '@/shared/ui/Button'
import { useReplies } from '../api/useComments'
import type { CommentTarget } from '../model/types'
import { CommentItem, type ReplyTarget } from './CommentItem'

type CommentRepliesProps = {
  target: CommentTarget
  parentId: string
  ownerId: string
  onReply: (to: ReplyTarget) => void
}

export function CommentReplies({ target, parentId, ownerId, onReply }: CommentRepliesProps) {
  const { t } = useTranslation('comments')
  const { data, isPending, isError, hasNextPage, isFetchingNextPage, fetchNextPage, refetch } = useReplies(parentId, true)

  if (isPending && !isError) return <p className="py-2 text-body-sm text-ink-muted">{t('comments.loading')}</p>
  if (isError && !data) {
    return (
      <div className="flex flex-col items-start gap-2 py-2">
        <Alert title={t('comments.error')} />
        <Button variant="outline" onClick={() => void refetch()}>{t('comments.retry')}</Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3 pt-2">
      <ul className="flex flex-col gap-3">
        {data?.comments.map((reply) => (
          <CommentItem key={reply.id} target={target} comment={reply} ownerId={ownerId} threadId={parentId} onReply={onReply} />
        ))}
      </ul>
      {hasNextPage && (
        <Button variant="text" loading={isFetchingNextPage} onClick={() => void fetchNextPage()} className="self-start">
          {t('comments.moreReplies')}
        </Button>
      )}
    </div>
  )
}
