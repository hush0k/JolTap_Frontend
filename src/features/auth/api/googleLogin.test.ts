import { beforeEach, describe, expect, it, vi } from 'vitest'
import { apiClient, tokenStorage } from '@/shared/api'
import { googleLogin } from './googleLogin'
import { LoginError } from './login'

vi.mock('@/shared/api', () => ({ apiClient: { post: vi.fn() }, tokenStorage: { set: vi.fn() } }))

describe('googleLogin', () => {
  beforeEach(() => vi.clearAllMocks())

  it('sends the ID token and stores the tokens from the answer', async () => {
    const tokens = { accessToken: 'a', refreshToken: 'r' }
    vi.mocked(apiClient.post).mockResolvedValue({ data: tokens })
    await googleLogin('id-token')
    expect(apiClient.post).toHaveBeenCalledWith('/auth/google', { idToken: 'id-token' })
    expect(tokenStorage.set).toHaveBeenCalledWith(tokens)
  })

  it('throws a LoginError when the server refuses the token', async () => {
    vi.mocked(apiClient.post).mockRejectedValue(new Error('boom'))
    await expect(googleLogin('bad')).rejects.toBeInstanceOf(LoginError)
  })
})
