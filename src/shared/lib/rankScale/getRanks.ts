import { fetchAllPages } from '@/shared/api'
import { env } from '@/shared/config'
import { buildRankScale, type RankResponse, type RankScale } from './rankScale'

export async function getRankScale(signal?: AbortSignal): Promise<RankScale> {
  const ranks = await fetchAllPages<RankResponse>('/ranks', { baseURL: env.apiRootUrl, signal })
  return buildRankScale(ranks)
}
