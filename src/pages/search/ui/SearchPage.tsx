import { useTranslation } from 'react-i18next'
import { InDevelopment } from '@/widgets/in-development'

// Not built yet: shows the "in development" placeholder
export function SearchPage() {
  const { t } = useTranslation('searchPage')
  return <InDevelopment title={t('searchPage.title')} />
}
