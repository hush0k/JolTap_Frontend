export type DraftKind = 'post' | 'route'

export type Draft = {
  id: string
  kind: DraftKind
  // Route name or the start of the post text; empty when the draft has neither yet
  title: string
  updatedAt: string
}
