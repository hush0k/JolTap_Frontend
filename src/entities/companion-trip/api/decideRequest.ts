import { useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@/shared/api'
import type { PageResponse } from '@/shared/api'
import { env } from '@/shared/config'
import type { JoinRequestDto, RequestStatus } from '../model/types'
import { tripKeys } from './useTrips'

export type Decision = 'accept' | 'reject'

async function decideRequest(requestId: string, decision: Decision): Promise<void> {
  await apiClient.post(`/companion/requests/${encodeURIComponent(requestId)}/${decision}`, null, {
    baseURL: env.apiRootUrl,
  })
}

type RequestsData = PageResponse<JoinRequestDto> | JoinRequestDto[]

// The decision shows on the request at once; a failure restores the cached requests.
// Afterwards requests and trips are refetched: an accepted request changes the seat count.
export function useDecideRequest() {
  const queryClient = useQueryClient()
  const requestsKey = [...tripKeys.all, 'requests'] as const
  return useMutation({
    mutationFn: ({ requestId, decision }: { requestId: string; decision: Decision }) => decideRequest(requestId, decision),
    onMutate: async ({ requestId, decision }) => {
      await queryClient.cancelQueries({ queryKey: requestsKey })
      const snapshot = queryClient.getQueriesData<RequestsData>({ queryKey: requestsKey })
      const status: RequestStatus = decision === 'accept' ? 'ACCEPTED' : 'REJECTED'
      const apply = (list: JoinRequestDto[]) => list.map((r) => (r.id === requestId ? { ...r, status } : r))
      queryClient.setQueriesData<RequestsData>({ queryKey: requestsKey }, (data) =>
        Array.isArray(data) ? apply(data) : data && { ...data, content: apply(data.content) },
      )
      return { snapshot }
    },
    onError: (_error, _vars, context) => context?.snapshot.forEach(([key, data]) => queryClient.setQueryData(key, data)),
    onSettled: () => queryClient.invalidateQueries({ queryKey: tripKeys.all }),
  })
}
