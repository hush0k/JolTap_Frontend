import { apiClient } from '@/shared/api'
import type { UserDto } from '../model/types'

export async function getCurrentUser(): Promise<UserDto> {
  const { data } = await apiClient.get<UserDto>('/users/me')
  return data
}
