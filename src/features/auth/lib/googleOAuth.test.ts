import { beforeEach, describe, expect, it, vi } from 'vitest'
import { GoogleSignInError, readGoogleResult, startGoogleSignIn } from './googleOAuth'

const jwt = (nonce: string) => `h.${btoa(JSON.stringify({ nonce }))}.s`

// Starts the sign-in and returns what the app asked Google for
function start() {
  const assign = vi.fn()
  vi.stubGlobal('location', { ...window.location, origin: 'https://site.test', assign })
  startGoogleSignIn('client-1', 'ru', '/routes')
  const query = new URL(assign.mock.calls[0][0] as string).searchParams
  return { state: query.get('state')!, nonce: query.get('nonce')! }
}

beforeEach(() => {
  sessionStorage.clear()
  vi.unstubAllGlobals()
})

describe('Google sign-in round trip', () => {
  it('returns the ID token and the page to open when state and nonce match', () => {
    const { state, nonce } = start()
    const token = jwt(nonce)
    expect(readGoogleResult(`#id_token=${token}&state=${state}`)).toEqual({ idToken: token, returnTo: '/routes' })
  })

  it('rejects a token that answers a different state or nonce', () => {
    const first = start()
    expect(() => readGoogleResult(`#id_token=${jwt(first.nonce)}&state=other`)).toThrow(GoogleSignInError)
    const second = start()
    expect(() => readGoogleResult(`#id_token=${jwt('other')}&state=${second.state}`)).toThrow(GoogleSignInError)
  })

  it('rejects a result nobody asked for and allows it only once', () => {
    expect(() => readGoogleResult('#id_token=x&state=y')).toThrow(GoogleSignInError)
    const { state, nonce } = start()
    const hash = `#id_token=${jwt(nonce)}&state=${state}`
    readGoogleResult(hash)
    expect(() => readGoogleResult(hash)).toThrow(GoogleSignInError)
  })

  it('treats access_denied as the visitor cancelling', () => {
    start()
    expect(() => readGoogleResult('#error=access_denied')).toThrowError(expect.objectContaining({ kind: 'cancelled' }))
  })
})
