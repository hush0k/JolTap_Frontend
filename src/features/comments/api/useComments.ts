import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import type { QueryClient } from '@tanstack/react-query'
import { useCurrentUser } from '@/entities/user'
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

// Queries of the comments cache as they were before an optimistic change: restored if the request fails
type Snapshot = ReturnType<QueryClient['getQueriesData']>

const restore = (queryClient: QueryClient, snapshot: Snapshot | undefined) =>
  snapshot?.forEach(([key, data]) => queryClient.setQueryData(key, data))

// Optimistic send: the comment is in the list at once (marked by a temporary id), the server answer
// refetches the lists, a failure removes it. `threadId` is the top-level comment a reply belongs to.
export type NewCommentVars = NewComment & { threadId?: string }

export function useCreateComment(target: CommentTarget) {
  const queryClient = useQueryClient()
  const { data: me } = useCurrentUser()
  return useMutation({
    mutationFn: ({ text, parentId }: NewCommentVars) => createComment(target, { text, parentId }, crypto.randomUUID()),
    onMutate: async ({ text, parentId, threadId }) => {
      await queryClient.cancelQueries({ queryKey: commentKeys.all })
      const snapshot = queryClient.getQueriesData({ queryKey: commentKeys.all })
      const now = new Date().toISOString()
      const name = me?.displayName ?? ''
      const temporary: CommentResponse = {
        id: `pending-${crypto.randomUUID()}`,
        clientId: null,
        postId: target.kind === 'post' ? target.id : null,
        routeId: target.kind === 'route' ? target.id : null,
        parentId: parentId ? (threadId ?? parentId) : null,
        user: { id: me?.id ?? '', firstName: name, lastName: null, nickname: name, avatar: me?.avatarUrl ?? null, rankId: null },
        content: text,
        repliesCount: 0,
        likesCount: 0,
        likedByMe: false,
        createdAt: now,
        updatedAt: now,
      }
      if (!parentId) {
        // The newest comment goes first on the first page of every sort order
        queryClient.setQueriesData<Pages>({ queryKey: commentKeys.lists(target) }, (data) =>
          data && {
            ...data,
            pages: data.pages.map((page, index) =>
              index === 0
                ? { ...page, content: [temporary, ...page.content], totalElements: page.totalElements + 1 }
                : page,
            ),
          },
        )
      } else {
        const thread = threadId ?? parentId
        patchComment(queryClient, thread, (c) => ({ repliesCount: c.repliesCount + 1 }))
        // Replies are oldest first: it goes to the end of the thread
        queryClient.setQueriesData<Pages>({ queryKey: commentKeys.replies(thread) }, (data) =>
          data && {
            ...data,
            pages: data.pages.map((page, index) =>
              index === data.pages.length - 1 ? { ...page, content: [...page.content, temporary] } : page,
            ),
          },
        )
      }
      return { snapshot }
    },
    onError: (_error, _vars, context) => restore(queryClient, context?.snapshot),
    onSettled: async () => {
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
    // The new text shows at once; a failure puts the old one back
    onMutate: async (text) => {
      await queryClient.cancelQueries({ queryKey: commentKeys.all })
      const before = patchComment(queryClient, commentId, () => ({ content: text }))
      return { previous: before?.content }
    },
    onSuccess: (saved) => {
      patchComment(queryClient, commentId, () => ({ content: saved.content, updatedAt: saved.updatedAt }))
    },
    onError: (_error, _text, context) => {
      if (context?.previous !== undefined) patchComment(queryClient, commentId, () => ({ content: context.previous }))
    },
  })
}

// The comment (and its replies) leave the lists at once; a failure puts them back
export function useDeleteComment(target: CommentTarget, commentId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => deleteComment(commentId),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: commentKeys.all })
      const snapshot = queryClient.getQueriesData({ queryKey: commentKeys.all })
      queryClient.setQueriesData<Pages>({ queryKey: commentKeys.all }, (data) => {
        if (!data) return data
        return {
          ...data,
          pages: data.pages.map((page) => {
            const content = page.content.filter((c) => c.id !== commentId)
            const removed = page.content.length - content.length
            return removed > 0 ? { ...page, content, totalElements: Math.max(0, page.totalElements - removed) } : page
          }),
        }
      })
      return { snapshot }
    },
    onError: (_error, _vars, context) => restore(queryClient, context?.snapshot),
    onSettled: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: commentKeys.lists(target) }),
        queryClient.invalidateQueries({ queryKey: commentKeys.allReplies() }),
      ])
    },
  })
}
