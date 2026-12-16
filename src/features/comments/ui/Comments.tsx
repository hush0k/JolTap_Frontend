import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useMinWidth } from '@/shared/lib'
import { Modal } from '@/shared/ui/Modal'
import { useComments } from '../api/useComments'
import type { CommentSort, CommentTarget } from '../model/types'
import { CommentsPanel } from './CommentsPanel'

// Tailwind `lg`: the panel is part of the card from here, below it opens as a bottom sheet
const LG = 1024

export type CommentsProps = {
  target: CommentTarget
  // Author of the post or route
  ownerId: string
  open: boolean
  onClose: () => void
  // Id of the inline block, for aria-controls of the toggle button
  id?: string
  // Spacing of the inline block, set by the card that hosts it
  className?: string
}

export function Comments({ target, ownerId, open, onClose, id, className = '' }: CommentsProps) {
  const { t } = useTranslation('comments')
  const inline = useMinWidth(LG)
  const [sort, setSort] = useState<CommentSort>('recent')
  const query = useComments(target, sort, open)
  if (!open) return null

  const total = query.data?.total ?? 0
  const title = total > 0 ? t('comments.titleCount', { count: total }) : t('comments.title')
  const panel = (layout: 'inline' | 'sheet') => (
    <CommentsPanel
      target={target}
      ownerId={ownerId}
      layout={layout}
      title={title}
      sort={sort}
      onSortChange={setSort}
      query={query}
    />
  )

  if (inline) {
    return (
      <section id={id} aria-label={title} className={`border-t border-hairline pt-4 ${className}`}>
        {panel('inline')}
      </section>
    )
  }
  return (
    <Modal open title={title} onClose={onClose} variant="sheet">
      {panel('sheet')}
    </Modal>
  )
}
