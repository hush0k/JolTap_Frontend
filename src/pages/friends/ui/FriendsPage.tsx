import { useTranslation } from 'react-i18next'
import { InDevelopment } from '@/widgets/in-development'

// Not built yet: shows the "in development" placeholder
export function FriendsPage() {
  const { t } = useTranslation('friendsPage')
  return <InDevelopment title={t('friendsPage.title')} />
}
