import { FileClock, FileText, Plus, Route, UserSearch } from 'lucide-react'
import { type KeyboardEvent, useEffect, useId, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'

const items = [
  { to: '/routes/new', labelKey: 'tabBar.createRoute', Icon: Route },
  { to: '/posts/new', labelKey: 'tabBar.createPost', Icon: FileText },
  { to: '/create?type=drafts', labelKey: 'tabBar.drafts', Icon: FileClock },
  { to: '/friends', labelKey: 'tabBar.findCompanions', Icon: UserSearch },
] as const

// Square "+" button inside the bar with a popup menu of creation actions
export function PlusMenu() {
  const { t } = useTranslation('bottomTabBar')
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const menuId = useId()

  useEffect(() => {
    if (!open) return
    rootRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus()
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open])

  const onKeyDown = (event: KeyboardEvent) => {
    if (!open) return
    if (event.key === 'Escape') {
      setOpen(false)
      buttonRef.current?.focus()
      return
    }
    if (event.key === 'Tab') {
      // Let focus move naturally, just close the menu
      setOpen(false)
      return
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const entries = [...(rootRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])]
      const index = entries.indexOf(document.activeElement as HTMLElement)
      const step = event.key === 'ArrowDown' ? 1 : -1
      const next = index === -1 ? (step === 1 ? 0 : entries.length - 1) : (index + step + entries.length) % entries.length
      entries[next]?.focus()
    }
  }

  return (
    <div ref={rootRef} onKeyDown={onKeyDown} className="relative flex h-16 w-17 flex-none items-center justify-center">
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={open ? t('tabBar.closeMenu') : t('tabBar.create')}
        onClick={() => setOpen((value) => !value)}
        className="flex size-12 items-center justify-center rounded-md bg-primary text-on-primary transition hover:brightness-95 active:scale-95 focus-visible:outline-offset-3 motion-reduce:transition-none"
      >
        <Plus
          aria-hidden="true"
          size={28}
          strokeWidth={2.2}
          className={`transition-transform motion-reduce:transition-none ${open ? 'rotate-45' : ''}`}
        />
      </button>
      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label={t('tabBar.createMenu')}
          className="absolute bottom-[calc(100%+10px)] left-1/2 z-10 flex w-55 -translate-x-1/2 flex-col gap-0.5 rounded-md bg-card p-1.5 shadow-raised"
        >
          {items.map(({ to, labelKey, Icon }) => (
            <Link
              key={to}
              to={to}
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex h-12 items-center gap-3 rounded-sm px-3 text-body font-semibold text-ink hover:bg-surface-soft active:bg-active-bg focus-visible:-outline-offset-2"
            >
              <Icon aria-hidden="true" size={22} strokeWidth={1.8} />
              {t(labelKey)}
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
