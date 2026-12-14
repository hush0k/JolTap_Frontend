import { Copy, Route } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Skeleton, SkeletonGroup } from '@/shared/ui/Skeleton'
import type { ExploreTile } from '../lib/mixTiles'
import { useExploreTiles } from '../model/useExploreTiles'

const badge = 'absolute right-2 top-2 inline-flex size-7 items-center justify-center rounded-full bg-ink/60 text-on-primary'

function Tile({ tile }: { tile: ExploreTile }) {
  const { t } = useTranslation('searchExplore')
  const isRoute = tile.type === 'route'
  const photo = isRoute ? tile.route.photos[0] : tile.post.images[0]
  const src = photo ? (photo.thumbUrl ?? photo.url) : null
  const multi = !isRoute && tile.post.images.length > 1
  const label = isRoute ? tile.route.title : (tile.post.text ?? t('searchExplore.post'))
  const author = isRoute ? tile.route.author.id : tile.post.author.id

  return (
    <Link
      to={`/users/${author}?item=${tile.key}`}
      aria-label={label}
      className="group relative block overflow-hidden bg-surface-soft focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring"
    >
      {src ? (
        <img src={src} alt="" loading="lazy" className="size-full object-cover transition-transform group-hover:scale-105 motion-reduce:transition-none" />
      ) : (
        <p className="line-clamp-6 p-3 text-body-sm text-ink">{label}</p>
      )}
      {isRoute && (
        <span aria-hidden className={badge}>
          <Route size={14} />
        </span>
      )}
      {multi && (
        <span aria-hidden className={badge}>
          <Copy size={14} />
        </span>
      )}
      {isRoute && (
        <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/70 to-transparent px-2.5 pb-2 pt-6 text-badge text-on-primary">
          {t('searchExplore.routeCaption', { region: tile.route.region || tile.route.title, count: tile.route.durationDays })}
        </span>
      )}
    </Link>
  )
}

// Mosaic of routes and posts under the search field: every 10 tiles = 1 big, 2 tall, 7 small
export function ExploreGrid() {
  const { t } = useTranslation('searchExplore')
  const { tiles, isPending, isError } = useExploreTiles()

  if (isPending) {
    return (
      <SkeletonGroup className="grid grid-cols-3 gap-0.5">
        {Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="aspect-square w-full" />)}
      </SkeletonGroup>
    )
  }
  if (isError) return <p className="p-6 text-center text-body-sm text-ink-muted">{t('searchExplore.error')}</p>

  return (
    <section
      aria-label={t('searchExplore.label')}
      className="grid grid-flow-dense grid-cols-3 gap-0.5 *:aspect-square [&>:nth-child(10n+1)]:col-span-2 [&>:nth-child(10n+1)]:row-span-2 [&>:nth-child(10n+7)]:row-span-2 [&>:nth-child(10n+8)]:row-span-2 [&>:nth-child(10n+7)]:aspect-auto [&>:nth-child(10n+8)]:aspect-auto [&>:nth-child(10n+1)]:aspect-auto"
    >
      {tiles.map((tile) => <Tile key={tile.key} tile={tile} />)}
    </section>
  )
}
