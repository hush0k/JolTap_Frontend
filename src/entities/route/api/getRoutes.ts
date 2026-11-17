import { apiClient } from '@/shared/api'
import type { PageResponse } from '@/shared/api'
import type { RouteSummaryDto } from '../model/types'

export type GetRoutesParams = {
  page?: number
  size?: number
}

// ASSUMPTION: verify against OpenAPI (backend docs unavailable): GET /routes with zero-based `page` and `size`
export async function getRoutes({ page = 0, size = 5 }: GetRoutesParams = {}): Promise<PageResponse<RouteSummaryDto>> {
  const { data } = await apiClient.get<PageResponse<RouteSummaryDto>>('/routes', { params: { page, size } })
  return data
}
