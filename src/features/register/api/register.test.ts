import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { server } from '@/shared/api/mocks/server'
import { emptyProfile } from '../model/types'
import { register } from './register'

const data = (photo: File | null) => ({
  ...emptyProfile,
  email: 'a@b.kz',
  photo: photo && { file: photo, preview: '' },
  password: 'Aa1!aaaa',
})

describe('register', () => {
  it('signs in and uploads the avatar when a photo is chosen', async () => {
    let uploadedAs: string | null = null
    server.use(
      http.post('*/auth/register', () => new HttpResponse(null, { status: 201 })),
      http.post('*/auth/login', () => HttpResponse.json({ accessToken: 'a', refreshToken: 'r' })),
      http.put('*/users/me/avatar', ({ request }) => {
        uploadedAs = request.headers.get('content-type')
        return HttpResponse.json({})
      }),
    )

    const result = await register(data(new File(['x'], 'me.png', { type: 'image/png' })))

    expect(result.signedIn).toBe(true)
    expect(uploadedAs).toContain('multipart/form-data')
  })

  it('does not sign in without a photo', async () => {
    server.use(http.post('*/auth/register', () => new HttpResponse(null, { status: 201 })))

    expect((await register(data(null))).signedIn).toBe(false)
  })
})
