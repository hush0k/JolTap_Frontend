import { type RefObject, useEffect, useId, useRef, useState } from 'react'
import { ChevronDown, HelpCircle } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { displayNameOf, useCurrentUser } from '@/entities/user'
import { useRankName } from '@/shared/lib/rankName'
import { Avatar } from '@/shared/ui/Avatar'
import { RankChip } from '@/shared/ui/RankChip'
import { Skeleton, SkeletonGroup } from '@/shared/ui/Skeleton'
import { Tooltip } from '@/shared/ui/Tooltip'
import { ProfileMenu } from './ProfileMenu'

const wrapperClass =
  'relative flex h-13 items-center gap-3 rounded-field py-1.5 pl-1.5 pr-1 transition hover:bg-surface-soft motion-reduce:transition-none'
// Stretched button: the whole pill is clickable while the help button stays a separate control
const triggerClass = 'truncate text-button text-ink after:absolute after:inset-0 after:rounded-field after:content-[""]'

// Open state of the dropdown; it closes on a click outside and on Escape
function useMenu(rootRef: RefObject<HTMLDivElement | null>) {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      rootRef.current?.querySelector<HTMLElement>('[aria-haspopup]')?.focus()
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open, rootRef])
  return { open, setOpen }
}

export function ProfileLink() {
  const { t } = useTranslation('header')
  const { data: user, isPending } = useCurrentUser()
  const rankName = useRankName()
  const menuId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const { open, setOpen } = useMenu(rootRef)
  const trigger = {
    type: 'button' as const,
    'aria-haspopup': 'menu' as const,
    'aria-expanded': open,
    'aria-controls': open ? menuId : undefined,
    onClick: () => setOpen((v) => !v),
    className: triggerClass,
  }
  const chevron = <ChevronDown aria-hidden size={16} className={`text-ink-muted transition-transform motion-reduce:transition-none ${open ? 'rotate-180' : ''}`} />
  const menu = open && <ProfileMenu id={menuId} onClose={() => setOpen(false)} />

  if (isPending) {
    return (
      <SkeletonGroup className={wrapperClass}>
        <Skeleton variant="circle" className="size-10" />
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-3 w-20" />
        </div>
      </SkeletonGroup>
    )
  }

  if (!user) {
    return (
      <div ref={rootRef} className={wrapperClass}>
        <Avatar alt={t('header.profile')} size={40} />
        <button {...trigger}>
          {t('header.profile')}{' '}
          <span className="sr-only">{t('header.openProfile')}</span>
        </button>
        {chevron}
        {menu}
      </div>
    )
  }

  const name = displayNameOf(user)

  return (
    <div ref={rootRef} className={wrapperClass}>
      <Avatar src={user.avatarUrl ?? undefined} alt={name} size={40} />
      <div className="flex min-w-0 flex-col items-start">
        <button {...trigger}>
          {name}{' '}
          <span className="sr-only">{t('header.openProfile')}</span>
        </button>
        <div className="flex items-center gap-1.5 text-caption text-ink-muted">
          <span className="truncate">@{user.username}</span>
          {user.rank ? (
            <RankChip level={user.rank.level} label={rankName(user.rank.level)} size="xs" amber />
          ) : (
            <>
              <span>· {t('header.noRank')}</span>
              <Tooltip text={t('header.howToGetRank')} placement="bottom" className="relative z-10">
                <button
                  type="button"
                  aria-label={t('header.howToGetRank')}
                  className="relative inline-flex size-4 cursor-pointer items-center justify-center rounded-full text-ink-muted before:absolute before:-inset-3 before:content-[''] hover:text-ink"
                >
                  <HelpCircle aria-hidden size={14} />
                </button>
              </Tooltip>
            </>
          )}
        </div>
      </div>
      {chevron}
      {menu}
    </div>
  )
}
