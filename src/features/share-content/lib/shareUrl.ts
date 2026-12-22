export type ShareKind = 'post' | 'route'

// A shared link opens the home feed with this publication pinned on top: /?post=<id> or /?route=<id>
export function buildShareUrl(kind: ShareKind, id: string, origin: string = window.location.origin): string {
  return `${origin}/?${kind}=${encodeURIComponent(id)}`
}

// Reads the pinned publication back from the query string
export function parseSharedParams(params: URLSearchParams): { kind: ShareKind; id: string } | null {
  for (const kind of ['post', 'route'] as const) {
    const id = params.get(kind)
    if (id) return { kind, id }
  }
  return null
}
