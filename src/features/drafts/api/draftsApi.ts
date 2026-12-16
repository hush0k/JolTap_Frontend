import { apiClient } from '@/shared/api'
import type { PageResponse } from '@/shared/api'
import { env } from '@/shared/config'
import type { Draft, DraftKind } from '../model/types'

const root = { baseURL: env.apiRootUrl }
const DRAFTS_PAGE_SIZE = 50
const SNIPPET = 80

// PostResponseDto and RouteResponseDto with status DRAFTED
type PostDraftDto = { id: string; content?: string; updatedAt?: string; createdAt: string }
type RouteDraftDto = { id: string; name?: string; updatedAt?: string; createdAt: string }

const snippet = (text = '') => {
  const line = text.trim().replace(/\s+/g, ' ')
  return line.length > SNIPPET ? `${line.slice(0, SNIPPET)}…` : line
}

export async function getDrafts(kind: DraftKind): Promise<Draft[]> {
  const params = { page: 0, size: DRAFTS_PAGE_SIZE }
  if (kind === 'post') {
    const { data } = await apiClient.get<PageResponse<PostDraftDto>>('/post/drafts', { ...root, params })
    return data.content.map((d) => ({ id: d.id, kind, title: snippet(d.content), updatedAt: d.updatedAt ?? d.createdAt }))
  }
  const { data } = await apiClient.get<PageResponse<RouteDraftDto>>('/routes/drafts', { ...root, params })
  return data.content.map((d) => ({ id: d.id, kind, title: snippet(d.name), updatedAt: d.updatedAt ?? d.createdAt }))
}

export async function deleteDraft({ kind, id }: Pick<Draft, 'kind' | 'id'>): Promise<void> {
  await apiClient.delete(`/${kind === 'post' ? 'post' : 'routes'}/${encodeURIComponent(id)}`, root)
}
