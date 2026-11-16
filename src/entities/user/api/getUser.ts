import { apiClient } from '@/shared/api'
import type { UserDto } from '../model/types'

export async function getUser(id: string): Promise<UserDto> {
  const { data } = await apiClient.get<UserDto>(`/users/${encodeURIComponent(id)}`)
  return data
}
