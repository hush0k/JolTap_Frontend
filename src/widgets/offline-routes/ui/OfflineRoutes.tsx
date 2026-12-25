import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { WifiOff } from 'lucide-react'
import { listSeenRoutes, RouteCard } from '@/entities/route'
import { EmptyState } from '@/shared/ui/EmptyState'

export function OfflineRoutes() {
  const { t } = useTranslation('offlineRoutes')
  const [routes] = useState(listSeenRoutes)

  return (
    <main className="mx-auto flex w-full max-w-app flex-col gap-3 px-3 py-3 lg:px-6 lg:py-6">
      <div role="status" className="flex items-start gap-3 rounded-lg bg-card px-5 py-4 lg:px-6">
        <WifiOff aria-hidden className="size-6 shrink-0 text-ink-muted" />
        <div>
          <h1 className="text-page-title text-ink">{t('offline.title')}</h1>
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
    </main>
  )
}
