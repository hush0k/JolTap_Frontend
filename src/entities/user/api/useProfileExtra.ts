import { useQuery } from '@tanstack/react-query'
import { apiClient } from '@/shared/api'
import { env } from '@/shared/config'
import type { ProfileEventDto, ProfileExtraDto } from '../model/types'

// NOT IN BACKEND YET: served by MSW only. Real requests are never sent (see env.useMocks),
// so blocks built on this data are absent in production.
async function getProfileExtra(id: string): Promise<ProfileExtraDto> {
  const { data } = await apiClient.get<ProfileExtraDto>(`/users/${encodeURIComponent(id)}/profile-extra`, {
    baseURL: env.apiRootUrl,
  })
  return data
}

export const profileExtraKey = (id: string) => ['user', 'profile-extra', id] as const

// data is undefined (and nothing is requested) unless mocks are on
export function useProfileExtra(id: string | undefined) {
  return useQuery({
    queryKey: profileExtraKey(id ?? ''),
    queryFn: () => getProfileExtra(id as string),
    enabled: env.useMocks && Boolean(id),
  })
}

async function getProfileEvents(id: string): Promise<ProfileEventDto[]> {
  const { data } = await apiClient.get<ProfileEventDto[]>(`/users/${encodeURIComponent(id)}/events-extra`, {
    baseURL: env.apiRootUrl,
  })
  return data
}

// Rating and rank events of the achievements timeline: mocks only
export function useProfileEvents(id: string | undefined) {
  return useQuery({
    queryKey: ['user', 'events-extra', id ?? ''],
    queryFn: () => getProfileEvents(id as string),
    enabled: env.useMocks && Boolean(id),
  })
}
