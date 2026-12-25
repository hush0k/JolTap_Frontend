import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { WifiOff } from 'lucide-react'
import { listSeenRoutes, RouteCard } from '@/entities/route'
import { EmptyState } from '@/shared/ui/EmptyState'

export function OfflineRoutes() {
  const { t } = useTranslation('offlineRoutes')
  const [routes] = useState(listSeenRoutes)

  return (
    // Same columns as the home feed, so the cards keep their online size
    <main className="mx-auto grid w-full max-w-app grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)_300px]">
      <div className="flex min-w-0 flex-col gap-3 lg:col-start-2 lg:py-6">
        <div role="status" className="flex items-center gap-3 rounded-md border border-hairline bg-surface p-4">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface-soft">
            <WifiOff aria-hidden className="size-5 text-ink-muted" />
          </span>
          <div className="min-w-0">
            <h1 className="text-body font-semibold text-ink">{t('offline.title')}</h1>
            <p className="text-body-sm text-ink-muted">{t('offline.text')}</p>
          </div>
        </div>
        {routes.length > 0 ? (
          routes.map((route) => <RouteCard key={route.id} route={route} readOnly />)
        ) : (
          <section className="rounded-lg bg-card">
            <EmptyState icon={WifiOff} title={t('offline.emptyTitle')} text={t('offline.emptyText')} />
          </section>
        )}
      </div>
    </main>
  )
}
