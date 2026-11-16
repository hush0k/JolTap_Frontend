import { useTranslation } from 'react-i18next'

// TEMPORARY stub until the real screen is built
export function NewRoutePage() {
  const { t } = useTranslation('newRoutePage')
  return (
    <main className="mx-auto w-full max-w-[1280px] px-4 py-6 lg:px-8">
      <h1 className="text-page-title text-ink">{t('newRoutePage.title')}</h1>
    </main>
  )
}
