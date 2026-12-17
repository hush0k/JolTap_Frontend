import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { MessageCircle } from 'lucide-react'
import { Alert } from '@/shared/ui/Alert'
import { Button } from '@/shared/ui/Button'
import { EmptyState } from '@/shared/ui/EmptyState'
import { Tabs } from '@/shared/ui/Tabs'
import { useCreateComment, type useComments } from '../api/useComments'
import { COMMENT_SORTS, type CommentSort, type CommentTarget } from '../model/types'
import { CommentComposer } from './CommentComposer'
import { CommentItem, type ReplyTarget } from './CommentItem'
import { CommentReplies } from './CommentReplies'

type CommentsPanelProps = {
  target: CommentTarget
  ownerId: string
  // inline: block inside a card (title included); sheet: content of a bottom sheet (the title is the sheet's)
  layout: 'inline' | 'sheet'
  title: string
  sort: CommentSort
  onSortChange: (sort: CommentSort) => void
  query: ReturnType<typeof useComments>
}

const replyToggle =
  'inline-flex h-9 items-center gap-2 text-body-sm font-semibold text-active-ink focus-visible:outline-2 focus-visible:outline-focus-ring'

export function CommentsPanel({ target, ownerId, layout, title, sort, onSortChange, query }: CommentsPanelProps) {
  const { t } = useTranslation('comments')
  const [replyTo, setReplyTo] = useState<ReplyTarget | null>(null)
  const [openThreads, setOpenThreads] = useState<ReadonlySet<string>>(new Set())
  const create = useCreateComment(target)
  const { data, isPending, isError, hasNextPage, isFetchingNextPage, fetchNextPage, refetch } = query
  const sheet = layout === 'sheet'

  const setThread = (id: string, open: boolean) =>
    setOpenThreads((prev) => {
      const next = new Set(prev)
      if (open) next.add(id)
      else next.delete(id)
      return next
    })

  // Not sent: the text goes back to the field
  const [failed, setFailed] = useState<{ text: string } | null>(null)

  // The comment shows up at once; the field is free while the server answers
  const submit = (text: string) => {
    create.mutate(
      { text, parentId: replyTo?.id, threadId: replyTo?.threadId },
      { onError: () => setFailed({ text }) },
    )
    if (replyTo) setThread(replyTo.threadId, true)
    setReplyTo(null)
  }

  const tabs = (
    <Tabs
      aria-label={t('comments.sortLabel')}
      value={sort}
      onChange={(value) => onSortChange(value as CommentSort)}
      items={COMMENT_SORTS.map((value) => ({
        value,
        label: t(value === 'recent' ? 'comments.sortRecent' : 'comments.sortPopular'),
      }))}
      compact
      className="gap-4"
    />
  )

  const loaded = data?.comments.length ?? 0
  const remaining = Math.max(0, (data?.total ?? 0) - loaded)

  const list = isPending && !isError ? (
    <p className="py-4 text-body-sm text-ink-muted">{t('comments.loading')}</p>
  ) : isError && !data ? (
    <div className="flex flex-col items-start gap-3 py-2">
      <Alert className="w-full" title={t('comments.error')} />
      <Button variant="outline" onClick={() => void refetch()}>{t('comments.retry')}</Button>
    </div>
  ) : loaded === 0 ? (
    <EmptyState icon={MessageCircle} title={t('comments.emptyTitle')} text={t('comments.emptyText')} />
  ) : (
    <div className="flex flex-col gap-4">
      <ul className="flex flex-col gap-4">
        {data?.comments.map((comment) => {
          const open = openThreads.has(comment.id)
          return (
            <CommentItem
              key={comment.id}
              target={target}
              comment={comment}
              ownerId={ownerId}
              onReply={setReplyTo}
              replies={
                comment.repliesCount > 0 || open ? (
                  <>
                    <button type="button" aria-expanded={open} onClick={() => setThread(comment.id, !open)} className={replyToggle}>
                      <span aria-hidden className="h-px w-5 bg-current" />
                      {open ? t('comments.hideReplies') : t('comments.showReplies', { count: comment.repliesCount })}
                    </button>
                    {open && <CommentReplies target={target} parentId={comment.id} ownerId={ownerId} onReply={setReplyTo} />}
                  </>
                ) : undefined
              }
            />
          )
        })}
      </ul>
      {hasNextPage && (
        <Button variant="text" loading={isFetchingNextPage} onClick={() => void fetchNextPage()} className="self-start">
          {t('comments.loadMore', { count: remaining })}
        </Button>
      )}
    </div>
  )

  const composer = (
    <CommentComposer replyTo={replyTo} onCancelReply={() => setReplyTo(null)} onSubmit={submit} error={create.isError} restore={failed} />
  )

  if (sheet) {
    return (
      <div className="-mx-4 -mb-4 flex h-[75dvh] min-h-0 flex-col md:-mx-5 md:-mb-5">
        <div className="border-b border-hairline px-4 md:px-5">{tabs}</div>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 md:px-5">{list}</div>
        <div className="border-t border-hairline bg-card px-4 py-3 md:px-5">{composer}</div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-card-title text-ink">{title}</h3>
        {tabs}
      </div>
      {list}
      <div className="border-t border-hairline pt-4">{composer}</div>
    </div>
  )
}
