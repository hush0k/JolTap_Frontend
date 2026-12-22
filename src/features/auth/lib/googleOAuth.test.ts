import { afterEach, describe, expect, it, vi } from 'vitest'
import { GoogleSignInError, parseCallbackHash, signInWithGoogle } from './googleOAuth'

const jwt = (nonce: string) => `h.${btoa(JSON.stringify({ nonce }))}.s`

// Opens the popup and returns what the app asked Google for
function open() {
  const popup = { closed: false }
  const spy = vi.spyOn(window, 'open').mockReturnValue(popup as Window)
  const result = signInWithGoogle('client-1', 'ru')
  const query = new URL(spy.mock.calls[0][0] as string).searchParams
  const send = (data: object, source: unknown = popup) =>
    window.dispatchEvent(new MessageEvent('message', { data: { type: 'joltap:google-id-token', ...data }, origin: window.location.origin, source: source as Window }))
  return { result, query, send }
}

afterEach(() => vi.restoreAllMocks())

describe('signInWithGoogle', () => {
  it('resolves with the ID token when state and nonce match', async () => {
    const { result, query, send } = open()
    const token = jwt(query.get('nonce')!)
    send({ idToken: token, state: query.get('state'), error: null })
    await expect(result).resolves.toBe(token)
  })

  it('rejects a token that answers a different state or nonce', async () => {
    const wrongState = open()
    wrongState.send({ idToken: jwt(wrongState.query.get('nonce')!), state: 'other', error: null })
    await expect(wrongState.result).rejects.toMatchObject({ kind: 'failed' })

    const wrongNonce = open()
    wrongNonce.send({ idToken: jwt('other'), state: wrongNonce.query.get('state'), error: null })
    await expect(wrongNonce.result).rejects.toMatchObject({ kind: 'failed' })
  })

  it('ignores messages that do not come from our popup', async () => {
    const { result, query, send } = open()
    send({ idToken: jwt(query.get('nonce')!), state: query.get('state'), error: null }, {})
    const settled = vi.fn()
    void result.then(settled, settled)
    await Promise.resolve()
    expect(settled).not.toHaveBeenCalled()
  })

  it('reports a blocked popup', async () => {
    vi.spyOn(window, 'open').mockReturnValue(null)
    await expect(signInWithGoogle('client-1', 'ru')).rejects.toEqual(new GoogleSignInError('popupBlocked'))
  })
})

describe('parseCallbackHash', () => {
  it('reads the token and state from the URL fragment', () => {
    expect(parseCallbackHash('#id_token=abc&state=s1')).toEqual({ idToken: 'abc', state: 's1', error: null })
  })
})
