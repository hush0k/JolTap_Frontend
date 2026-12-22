import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { tokenStorage } from '@/shared/api'
import { useDeleteAccount } from './useAccount'

vi.mock('./accountApi', () => ({ deleteAccount: vi.fn().mockResolvedValue(undefined), updateAccount: vi.fn() }))
vi.mock('@/entities/user', () => ({ userKeys: { all: ['user'] }, useCurrentUserId: () => ({ data: 'u1' }) }))

describe('useDeleteAccount', () => {
  it('drops the session and the cache once the account is deleted', async () => {
    tokenStorage.set({ accessToken: 'a', refreshToken: 'r' })
    const queryClient = new QueryClient()
    queryClient.setQueryData(['user', 'me'], { id: 'u1' })
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}><MemoryRouter>{children}</MemoryRouter></QueryClientProvider>
    )

    const { result } = renderHook(() => useDeleteAccount(), { wrapper })
    act(() => result.current.mutate())
    await waitFor(() => expect(tokenStorage.getRefresh()).toBeNull())
    expect(queryClient.getQueryData(['user', 'me'])).toBeUndefined()
  })
})
