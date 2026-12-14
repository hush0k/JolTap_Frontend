import { describe, expect, it } from 'vitest'
import type { PostDto } from '@/entities/post'
import type { RouteSummaryDto } from '@/entities/route'
import { buildPublications } from './buildPublications'

const post = (id: string, createdAt: string) => ({ id, createdAt }) as PostDto
const route = (id: string, createdAt: string) => ({ id, createdAt }) as RouteSummaryDto

describe('buildPublications', () => {
  it('merges posts and routes, newest first, with unique keys', () => {
    const items = buildPublications(
      [post('1', '2026-01-01T00:00:00Z'), post('2', '2026-03-01T00:00:00Z')],
      [route('1', '2026-02-01T00:00:00Z')],
    )

    expect(items.map((i) => i.key)).toEqual(['post-2', 'route-1', 'post-1'])
  })
})
