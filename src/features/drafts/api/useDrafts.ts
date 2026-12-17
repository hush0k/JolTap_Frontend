import { useMutation, useQueries, useQueryClient } from '@tanstack/react-query'
import { postKeys } from '@/entities/post'
import { routeKeys } from '@/entities/route'
import type { Draft, DraftKind } from '../model/types'
import { deleteDraft, getDrafts } from './draftsApi'

const draftsKey = (kind: DraftKind) => [...(kind === 'post' ? postKeys.all : routeKeys.all), 'drafts'] as const

// Drafts of posts and routes in one list, the most recently edited first
export function useDrafts() {
  const results = useQueries({
    queries: (['post', 'route'] as const).map((kind) => ({
      queryKey: draftsKey(kind),
      queryFn: () => getDrafts(kind),
      // A draft is created and changed by autosave elsewhere, so always show the fresh list
      refetchOnMount: 'always' as const,
    })),
  })
  const drafts: Draft[] = results
    .flatMap((r) => r.data ?? [])
    .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
  return {
    drafts,
    isPending: results.some((r) => r.isPending),
    isError: results.some((r) => r.isError),
    refetch: () => Promise.all(results.map((r) => r.refetch())),
  }
}

export function useDeleteDraft() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteDraft,
    // The draft leaves the list at once; a failure brings it back
    onMutate: async ({ kind, id }) => {
      await queryClient.cancelQueries({ queryKey: draftsKey(kind) })
      const previous = queryClient.getQueryData<Draft[]>(draftsKey(kind))
      queryClient.setQueryData<Draft[]>(draftsKey(kind), (drafts) => drafts?.filter((draft) => draft.id !== id))
      return { previous }
    },
    onError: (_error, { kind }, context) => queryClient.setQueryData(draftsKey(kind), context?.previous),
    onSettled: (_data, _error, { kind }) => queryClient.invalidateQueries({ queryKey: draftsKey(kind) }),
  })
}
