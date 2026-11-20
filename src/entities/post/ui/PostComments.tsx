import { useTranslation } from 'react-i18next'
import { MessageCircle } from 'lucide-react'
import { useRankName } from '@/shared/lib/rankName'
import { Avatar } from '@/shared/ui/Avatar'
import { usePostComments } from '../api/usePost'
import { formatPostDate } from '../lib/formatPostDate'

type PostCommentsProps = {
  postId: string
  postAuthorId: string
  id: string
}

export function PostComments({ postId, postAuthorId, id }: PostCommentsProps) {
  const { t, i18n } = useTranslation('post')
  const rankName = useRankName()
  const { data, isPending, isError } = usePostComments(postId, true)

  return (
    <section id={id} className="mx-4 mb-2 mt-1 flex flex-col gap-3 border-t border-hairline pt-3.5">
      <h3 className="text-card-title text-ink">{t('post.commentsTitle')}</h3>
      {isPending ? (
        <p className="text-body-sm text-ink-muted">{t('post.commentsLoading')}</p>
      ) : isError ? (
        <p role="alert" className="text-body-sm text-ink-muted">{t('post.commentsError')}</p>
      ) : data.length === 0 ? (
        <div className="flex flex-col items-center gap-1 py-4 text-center">
          <span className="mb-1 inline-flex size-14 items-center justify-center rounded-pill bg-surface-soft text-ink-muted">
            <MessageCircle aria-hidden className="size-6" />
          </span>
          <p className="text-body font-semibold text-ink">{t('post.emptyTitle')}</p>
          <p className="text-body-sm text-ink-muted">{t('post.emptyText')}</p>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {data.map((c) => {
            const name = c.author.displayName ?? c.author.username
            return (
              <li key={c.id} className="flex gap-2.5">
                <Avatar src={c.author.avatarUrl ?? undefined} alt={name} size={32} />
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 text-body-sm">
                    <span className="truncate font-bold text-ink">{name}</span>
                    {c.author.id === postAuthorId && (
                      <span className="rounded-xs bg-active-bg px-1.5 text-badge text-active-ink">{t('post.authorTag')}</span>
                    )}
                  </p>
                  <p className="text-counter text-ink-muted">
                    {rankName(c.author.rank.level)} · {formatPostDate(c.createdAt, i18n.language)}
                  </p>
                  <p className="mt-0.5 whitespace-pre-line text-body">{c.text}</p>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
