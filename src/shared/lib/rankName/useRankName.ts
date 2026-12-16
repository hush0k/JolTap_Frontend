import { useTranslation } from 'react-i18next'

// Translated rank name by level (1-6); the API title is not shown to users
export function useRankName() {
  const { t } = useTranslation('common')
  const names = {
    1: t('ui.rankNames.1'),
    2: t('ui.rankNames.2'),
    3: t('ui.rankNames.3'),
    4: t('ui.rankNames.4'),
    5: t('ui.rankNames.5'),
    6: t('ui.rankNames.6'),
  } as const
  return (level: number): string => names[level as 1 | 2 | 3 | 4 | 5 | 6] ?? ''
}
