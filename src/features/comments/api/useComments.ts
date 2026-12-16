import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import type { InfiniteData } from '@tanstack/react-query'
import type { PageResponse } from '@/shared/api'
import { useRankScale } from '@/shared/lib/rankScale'
import { toComment } from '../lib/toComment'
import type { CommentResponse, CommentSort, CommentTarget } from '../model/types'
import { createComment, deleteComment, getComments, getReplies, setCommentLike, updateComment } from './commentsApi'
import type { NewComment } from './commentsApi'

type Pages = InfiniteData<PageResponse<CommentResponse>, number>

export const commentKeys = {
  all: ['comments'] as const,
  lists: (target: CommentTarget) => [...commentKeys.all, 'list', target.kind, target.id] as const,
  list: (target: CommentTarget, sort: CommentSort) => [...commentKeys.lists(target), sort] as const,
  allReplies: () => [...commentKeys.all, 'replies'] as const,
  replies: (commentId: string) => [...commentKeys.allReplies(), commentId] as const,
}

const nextPage = ({ page, totalPages }: PageResponse<CommentResponse>) => (page + 1 < totalPages ? page + 1 : undefined)

// Pages stay in the cache as the server sent them; they become UI models in `select`.
// Waits for the rank scale so the rank is known on the first render.
function useCommentPages(
  queryKey: readonly unknown[],
  load: (page: number) => Promise<PageResponse<CommentResponse>>,
  enabled: boolean,
) {
  const scale = useRankScale()
  return useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam }) => load(pageParam),
    initialPageParam: 0,
    getNextPageParam: nextPage,
    enabled: enabled && !scale.isPending,
    select: (data) => ({
      comments: data.pages.flatMap((page) => page.content.map((c) => toComment(c, scale.data ?? []))),
      // Of top-level comments: replies are not counted by the server
      total: data.pages[0]?.totalElements ?? 0,
    }),
  })
}

export function useComments(target: CommentTarget, sort: CommentSort, enabled: boolean) {
  return useCommentPages(commentKeys.list(target, sort), (page) => getComments(target, sort, page), enabled)
}

export function useReplies(commentId: string, enabled: boolean) {
  return useCommentPages(commentKeys.replies(commentId), (page) => getReplies(commentId, page), enabled)
}

export function useCreateComment(target: CommentTarget) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (comment: NewComment) => createComment(target, comment, crypto.randomUUID()),
    onSuccess: async () => {
      // A reply can attach to its top-level comment, so every thread is refreshed
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: commentKeys.lists(target) }),
        queryClient.invalidateQueries({ queryKey: commentKeys.allReplies() }),
      ])
    },
  })
}

type LikeState = Pick<CommentResponse, 'likedByMe' | 'likesCount'>

// Patches one comment in every cached list and thread; returns it as it was before
function patchComment(
  queryClient: ReturnType<typeof useQueryClient>,
  id: string,
  patch: (comment: CommentResponse) => Partial<CommentResponse>,
): CommentResponse | undefined {
  let before: CommentResponse | undefined
  queryClient.setQueriesData<Pages>({ queryKey: commentKeys.all }, (data) => {
    if (!data) return data
    return {
      ...data,
      pages: data.pages.map((page) => ({
        ...page,
        content: page.content.map((c) => {
          if (c.id !== id) return c
          before ??= c
          return { ...c, ...patch(c) }
        }),
      })),
    }
  })
  return before
}

// Optimistic like: the click shows at once, the server answer replaces it, a failure rolls it back.
// Clicks on one comment run one after another.
export function useLikeComment(commentId: string) {
  const queryClient = useQueryClient()
  const mutationKey = ['comments', 'like', commentId]
  // 1 means only this request is in flight, so nothing newer would be overwritten
  const isLast = () => queryClient.isMutating({ mutationKey }) === 1
  return useMutation({
    mutationKey,
    scope: { id: `comment-like:${commentId}` },
    mutationFn: ({ like }: { like: boolean }) => setCommentLike(commentId, like),
    onMutate: async ({ like }) => {
      await queryClient.cancelQueries({ queryKey: commentKeys.all })
      const before = patchComment(queryClient, commentId, (c) => ({
        likedByMe: like,
        likesCount: Math.max(0, c.likesCount + (like ? 1 : -1)),
      }))
      const previous: LikeState | undefined = before && { likedByMe: before.likedByMe, likesCount: before.likesCount }
      return { previous }
    },
    onSuccess: (state) => {
      if (isLast()) patchComment(queryClient, commentId, () => ({ likedByMe: state.liked, likesCount: state.likesCount }))
    },
    onError: (_error, _vars, context) => {
      if (isLast() && context?.previous) patchComment(queryClient, commentId, () => context.previous as LikeState)
    },
  })
}

// The server returns the saved comment, its text replaces the cached one
export function useEditComment(commentId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (text: string) => updateComment(commentId, text),
    onSuccess: (saved) => {
      patchComment(queryClient, commentId, () => ({ content: saved.content, updatedAt: saved.updatedAt }))
    },
  })
}

// Replies of the comment go with it, so lists and threads are refetched
export function useDeleteComment(target: CommentTarget, commentId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => deleteComment(commentId),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: commentKeys.lists(target) }),
        queryClient.invalidateQueries({ queryKey: commentKeys.allReplies() }),
      ])
    },
  })
}
