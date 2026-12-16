import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { FileText, FileX, Route, Trash2 } from 'lucide-react'
import { Alert } from '@/shared/ui/Alert'
import { Button } from '@/shared/ui/Button'
import { EmptyState } from '@/shared/ui/EmptyState'
import { IconButton } from '@/shared/ui/IconButton'
import { Modal } from '@/shared/ui/Modal'
import { useDeleteDraft, useDrafts } from '../api/useDrafts'
import type { Draft, DraftKind } from '../model/types'

type DraftsListProps = {
  onOpen: (kind: DraftKind, id: string) => void
}

export function DraftsList({ onOpen }: DraftsListProps) {
  const { t, i18n } = useTranslation('drafts')
  const { drafts, isPending, isError, refetch } = useDrafts()
  const remove = useDeleteDraft()
  const [toDelete, setToDelete] = useState<Draft | null>(null)

  if (isPending) return <p className="text-body-sm text-ink-muted">{t('drafts.loading')}</p>
  if (isError && drafts.length === 0) {
    return (
      <div className="flex flex-col items-start gap-3">
        <Alert className="w-full" title={t('drafts.error')} />
        <Button variant="outline" onClick={() => void refetch()}>{t('drafts.retry')}</Button>
      </div>
    )
  }
  if (drafts.length === 0) return <EmptyState icon={FileX} title={t('drafts.emptyTitle')} text={t('drafts.emptyText')} />

  const date = new Intl.DateTimeFormat(i18n.language, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

  return (
    <>
      <ul className="flex flex-col gap-3">
        {drafts.map((draft) => {
          const Icon = draft.kind === 'post' ? FileText : Route
          return (
            <li key={`${draft.kind}:${draft.id}`} className="flex items-center gap-2 rounded-md border border-hairline bg-card shadow-card">
              <button
                type="button"
                onClick={() => onOpen(draft.kind, draft.id)}
                className="flex min-h-16 min-w-0 flex-1 items-center gap-4 rounded-md p-4 text-left hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-md bg-active-bg text-active-ink">
                  <Icon aria-hidden size={22} strokeWidth={1.8} />
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="truncate text-body font-semibold">{draft.title || t('drafts.untitled')}</span>
                  <span className="text-body-sm text-ink-muted">
                    {t(`drafts.${draft.kind}`)} · {date.format(new Date(draft.updatedAt))}
                  </span>
                </span>
              </button>
              <IconButton
                icon={Trash2}
                variant="text"
                aria-label={t('drafts.delete')}
                onClick={() => setToDelete(draft)}
                className="mr-2 shrink-0"
              />
            </li>
          )
        })}
      </ul>

      <Modal open={toDelete !== null} onClose={() => setToDelete(null)} variant="modal" title={t('drafts.deleteTitle')}>
        <p className="text-body text-ink-muted">{t('drafts.deleteText')}</p>
        {remove.isError && <p role="alert" className="text-body-sm text-ink-muted">{t('drafts.deleteError')}</p>}
        <div className="flex gap-2">
          <Button
            loading={remove.isPending}
            onClick={() => toDelete && remove.mutate(toDelete, { onSuccess: () => setToDelete(null) })}
          >
            {t('drafts.deleteConfirm')}
          </Button>
          <Button variant="outline" onClick={() => setToDelete(null)}>{t('drafts.cancel')}</Button>
        </div>
      </Modal>
    </>
  )
}
