import { useQueryClient } from '@tanstack/react-query'
import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { defaultLanguage, supportedLanguages } from '@/shared/config'
import { rankScaleQuery } from '@/shared/lib/rankScale'
import type { PostContext } from './getPost'

// Loads what a post response needs to become a PostDto: the rank scale and the UI language
export function usePostContext(): () => Promise<PostContext> {
  const queryClient = useQueryClient()
  const { i18n } = useTranslation()
  const language = supportedLanguages.find((l) => l === i18n.resolvedLanguage) ?? defaultLanguage
  return useCallback(
    async () => ({ scale: await queryClient.ensureQueryData(rankScaleQuery), language }),
    [queryClient, language],
  )
}
