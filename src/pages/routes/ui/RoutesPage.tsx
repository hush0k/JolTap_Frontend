import { useTranslation } from 'react-i18next'

// TEMPORARY stub until the real screen is built
export function RoutesPage() {
  const { t } = useTranslation('routesPage')
  return (
    <main className="mx-auto w-full max-w-[1280px] px-4 py-6 lg:px-8">
      <h1 className="text-page-title text-ink">{t('routesPage.title')}</h1>
    </main>
  )
}
