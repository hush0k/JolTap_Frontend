import { useTranslation } from 'react-i18next'
import { InDevelopment } from '@/widgets/in-development'

// Not built yet: shows the "in development" placeholder
export function RoutesPage() {
  const { t } = useTranslation('routesPage')
  return <InDevelopment title={t('routesPage.title')} />
}
