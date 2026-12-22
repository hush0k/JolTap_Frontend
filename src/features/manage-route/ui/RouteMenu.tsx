import { useEffect, useId, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { MoreHorizontal, Pencil, Trash2 } from 'lucide-react'
import { useCurrentUserId } from '@/entities/user'
import { IconButton } from '@/shared/ui/IconButton'
import { DeleteRouteDialog } from './DeleteRouteDialog'
import { EditRouteDialog } from './EditRouteDialog'

type RouteMenuProps = {
  routeId: string
  authorId: string
  story: string | null
}

const item =
  'flex min-h-11 w-full cursor-pointer items-center gap-3 px-4 text-left text-body-sm font-semibold text-ink hover:bg-surface-soft focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring'

// "..." button with Edit and Delete, shown to the author of the route only
export function RouteMenu({ routeId, authorId, story }: RouteMenuProps) {
  const { t } = useTranslation('manageRoute')
  const { data: myId } = useCurrentUserId()
  const menuId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [dialog, setDialog] = useState<'edit' | 'delete' | null>(null)

  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      rootRef.current?.querySelector('button')?.focus()
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  if (myId !== authorId) return null

  const choose = (next: 'edit' | 'delete') => {
    setOpen(false)
    setDialog(next)
  }

  return (
    <div ref={rootRef}>
      <IconButton
        icon={MoreHorizontal}
        aria-label={t('manageRoute.menu')}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((v) => !v)}
        className="text-ink-muted"
      />
      {open && (
        <div
          id={menuId}
          role="menu"
          className="absolute right-0 top-full z-20 mt-1 w-48 overflow-hidden rounded-md bg-card py-1 shadow-raised"
        >
          <button type="button" role="menuitem" autoFocus onClick={() => choose('edit')} className={item}>
            <Pencil aria-hidden className="size-4" />
            {t('manageRoute.edit')}
          </button>
          <button type="button" role="menuitem" onClick={() => choose('delete')} className={item}>
            <Trash2 aria-hidden className="size-4" />
            {t('manageRoute.delete')}
          </button>
        </div>
      )}
      {dialog === 'edit' && <EditRouteDialog routeId={routeId} story={story ?? ''} onClose={() => setDialog(null)} />}
      {dialog === 'delete' && <DeleteRouteDialog routeId={routeId} onClose={() => setDialog(null)} />}
    </div>
  )
}
