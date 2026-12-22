export type ShareKind = 'post' | 'route'

type ShareUrlOptions = {
  // Link to the author's profile instead of the home feed
  authorId?: string
  origin?: string
}

// A shared link opens the home feed with this publication pinned on top: /?post=<id> or /?route=<id>;
// with an author it opens that profile on the publication: /users/<author>?post=<id>
export function buildShareUrl(kind: ShareKind, id: string, { authorId, origin = window.location.origin }: ShareUrlOptions = {}): string {
  const path = authorId ? `/users/${encodeURIComponent(authorId)}` : '/'
  return `${origin}${path}?${kind}=${encodeURIComponent(id)}`
}

// Reads the pinned publication back from the query string
export function parseSharedParams(params: URLSearchParams): { kind: ShareKind; id: string } | null {
  for (const kind of ['post', 'route'] as const) {
    const id = params.get(kind)
    if (id) return { kind, id }
  }
  return null
}
