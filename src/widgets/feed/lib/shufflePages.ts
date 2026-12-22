import { createSeededRng, hashString } from './seededRng'

// Mixes the items of every loaded page in a random but repeatable order. Pages keep their place, so
// what is already on screen does not move when the next page loads, and a deleted item does not
// reshuffle the rest: each item's place depends only on the seed and its own id.
export function shufflePages<T extends { id: string }>(pages: readonly (readonly T[])[], seed: string): T[] {
  const weight = (item: T) => createSeededRng(hashString(`${seed}|${item.id}`))()
  return pages.flatMap((page) => [...page].sort((a, b) => weight(a) - weight(b)))
}
