import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import type { ReactNode } from 'react'
import { describe, expect, it } from 'vitest'
import { server } from '@/shared/api/mocks/server'
import { pendingAvatar } from '../model/pendingAvatar'
import { useRetryAvatarUpload } from './useRetryAvatarUpload'

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={new QueryClient({ defaultOptions: { mutations: { retry: false } } })}>{children}</QueryClientProvider>
)

describe('useRetryAvatarUpload', () => {
  it('keeps the saved file when the upload fails and clears it after a success', async () => {
    pendingAvatar.set(new File(['x'], 'me.png', { type: 'image/png' }))
    server.use(http.put('*/users/me/avatar', () => new HttpResponse(null, { status: 500 })))
    const { result } = renderHook(() => useRetryAvatarUpload(), { wrapper })

    act(() => result.current.mutate())
    await waitFor(() => expect(result.current.isError).toBe(true))
    expect(pendingAvatar.get()).not.toBeNull()

    server.use(http.put('*/users/me/avatar', () => HttpResponse.json({ avatar: 'https://x/a.webp' })))
    act(() => result.current.mutate())
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(pendingAvatar.get()).toBeNull()
  })
})
