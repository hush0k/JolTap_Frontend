import { Copy, Route } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { EmptyState } from '@/shared/ui/EmptyState'
import { Skeleton, SkeletonGroup } from '@/shared/ui/Skeleton'
import { useProfilePublications } from '../model/useProfilePublications'
import type { Publication } from '../lib/buildPublications'

function Tile({ item, big }: { item: Publication; big: boolean }) {
  const { t } = useTranslation('profilePublications')
  const isRoute = item.type === 'route'
  const photo = isRoute ? item.route.photos[0] : item.post.images[0]
  const src = photo?.url ?? null
  const multi = !isRoute && item.post.images.length > 1
  const label = isRoute ? item.route.title : (item.post.text ?? t('profilePublications.post'))

  return (
    <Link
      to={{ search: `?item=${item.key}` }}
      aria-label={label}
      className={`group relative block overflow-hidden bg-surface-soft focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring ${
        big ? 'col-span-2 row-span-2' : 'aspect-square'
      }`}
    >
      {src ? (
        <img src={src} alt="" loading="lazy" className="size-full object-cover transition-transform group-hover:scale-105 motion-reduce:transition-none" />
      ) : (
        <p className="line-clamp-6 p-3 text-body-sm text-ink">{item.type === 'post' ? item.post.text : item.route.title}</p>
      )}
      {isRoute && (
        <span aria-hidden className="absolute left-2 top-2 inline-flex size-7 items-center justify-center rounded-full bg-ink/60 text-on-primary">
          <Route size={14} />
        </span>
      )}
      {multi && (
        <span aria-hidden className="absolute right-2 top-2 inline-flex size-7 items-center justify-center rounded-full bg-ink/60 text-on-primary">
          <Copy size={14} />
        </span>
      )}
      {isRoute && (
        <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/70 to-transparent px-2.5 pb-2 pt-6 text-badge text-on-primary">
          {t('profilePublications.routeCaption', { region: item.route.region || item.route.title, count: item.route.durationDays })}
        </span>
      )}
    </Link>
  )
}

// "Publications" tab: tiles of the user's posts and routes; a tile opens the list at that item
export function ProfilePublications({ userId }: { userId?: string }) {
  const { t } = useTranslation('profilePublications')
  const { items, isPending, isError } = useProfilePublications(userId)

  if (isPending) {
    return (
      <SkeletonGroup className="grid grid-cols-3 gap-0.5">
        {Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="aspect-square w-full" />)}
      </SkeletonGroup>
    )
  }
  if (isError) return <p className="rounded-none bg-card lg:rounded-lg p-6 text-body-sm text-ink-muted">{t('profilePublications.error')}</p>
  if (items.length === 0) {
    return (
      <div className="rounded-none bg-card lg:rounded-lg p-6">
        <EmptyState title={t('profilePublications.emptyTitle')} text={t('profilePublications.emptyText')} />
      </div>
    )
  }

  return (
    <section aria-label={t('profilePublications.label')} className="grid grid-cols-3 gap-0.5 overflow-hidden rounded-lg">
      {items.map((item, i) => (
        <Tile key={item.key} item={item} big={i === 0 && items.length >= 3} />
      ))}
    </section>
  )
}
