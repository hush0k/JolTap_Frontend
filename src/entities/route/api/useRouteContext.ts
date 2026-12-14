import { useQueryClient } from '@tanstack/react-query'
import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { defaultLanguage, supportedLanguages } from '@/shared/config'
import { rankScaleQuery } from '@/shared/lib/rankScale'
import type { RoutesContext } from './getRoutes'

// Loads what route responses need to become RouteSummaryDto: the rank scale, the UI language and category names
export function useRouteContext(): () => Promise<RoutesContext> {
  const queryClient = useQueryClient()
  const { t, i18n } = useTranslation('route')
  const language = supportedLanguages.find((l) => l === i18n.resolvedLanguage) ?? defaultLanguage
  return useCallback(
    async () => ({
      scale: await queryClient.ensureQueryData(rankScaleQuery),
      language,
      categoryNames: {
        lodging: t('route.categoryLodging'),
        transport: t('route.categoryTransport'),
        food: t('route.categoryFood'),
        tickets: t('route.categoryTickets'),
        other: t('route.categoryOther'),
      },
    }),
    [queryClient, language, t],
  )
}
