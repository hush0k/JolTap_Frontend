import { apiClient } from '@/shared/api'
import type { MateSuggestionDto, PopularRouteDto, TopTravelerDto } from '../model/types'

export async function getTopTravelers(): Promise<TopTravelerDto[]> {
  const { data } = await apiClient.get<TopTravelerDto[]>('/home/top-travelers')
  return data
}

export async function getMateSuggestions(): Promise<MateSuggestionDto[]> {
  const { data } = await apiClient.get<MateSuggestionDto[]>('/home/mate-suggestions')
  return data
}

export async function getPopularRoutes(): Promise<PopularRouteDto[]> {
  const { data } = await apiClient.get<PopularRouteDto[]>('/home/popular-routes')
  return data
}
