import { apiClient } from '@/shared/api'
import type { PageResponse } from '@/shared/api'
import { env } from '@/shared/config'
import type { CommentLikeState, CommentResponse, CommentSort, CommentTarget } from '../model/types'

export const COMMENTS_PAGE_SIZE = 10

const root = { baseURL: env.apiRootUrl }
const listUrl = ({ kind, id }: CommentTarget) => `/${kind}/${encodeURIComponent(id)}/comments`

// Top-level comments of a post or a route; `sort` is applied by the server (the paging sort is ignored)
export async function getComments(target: CommentTarget, sort: CommentSort, page: number) {
  const { data } = await apiClient.get<PageResponse<CommentResponse>>(listUrl(target), {
    ...root,
    params: { sort, page, size: COMMENTS_PAGE_SIZE },
  })
  return data
}

// Replies are always oldest first
export async function getReplies(commentId: string, page: number) {
  const { data } = await apiClient.get<PageResponse<CommentResponse>>(
    `/comment/${encodeURIComponent(commentId)}/replies`,
    { ...root, params: { page, size: COMMENTS_PAGE_SIZE } },
  )
  return data
}

export type NewComment = { text: string; parentId?: string }

// clientId makes a retry of the same request return the already created comment
export async function createComment(target: CommentTarget, { text, parentId }: NewComment, clientId: string) {
  const { data } = await apiClient.post<CommentResponse>(
    listUrl(target),
    { content: text, parentId, clientId },
    root,
  )
  return data
}

export async function setCommentLike(commentId: string, like: boolean) {
  const url = `/comment/${encodeURIComponent(commentId)}/like`
  const { data } = like
    ? await apiClient.put<CommentLikeState>(url, undefined, root)
    : await apiClient.delete<CommentLikeState>(url, root)
  return data
}

export async function updateComment(commentId: string, text: string) {
  const { data } = await apiClient.patch<CommentResponse>(
    `/comment/${encodeURIComponent(commentId)}`,
    { content: text },
    root,
  )
  return data
}

// Also deletes the replies of the comment
export async function deleteComment(commentId: string) {
  await apiClient.delete(`/comment/${encodeURIComponent(commentId)}`, root)
}
