import { QueryClient, type InfiniteData } from '@tanstack/react-query'
import { describe, expect, it } from 'vitest'
import type { PageResponse } from '@/shared/api'
import { postFixtures } from '../api/mocks'
import { postKeys } from '../api/usePost'
import type { PostDto } from '../model/types'
import { findPostInCache, patchPostCache } from './patchPostCache'

type FeedData = InfiniteData<PageResponse<PostDto>, number>

const post = (id: string): PostDto => {
  const found = postFixtures.find((p) => p.id === id)
  if (!found) throw new Error(`no fixture ${id}`)
  return found
}

const page = (content: PostDto[], pageNo: number): PageResponse<PostDto> => ({
  content,
  page: pageNo,
  size: 10,
  totalElements: content.length,
  totalPages: 2,
})

const feed = (pages: PageResponse<PostDto>[]): FeedData => ({ pages, pageParams: pages.map((_, i) => i) })

const like = (p: PostDto): PostDto => ({ ...p, likedByMe: true })

describe('patchPostCache', () => {
  it('patches a post on page 2 of a feed and in its detail', () => {
    const client = new QueryClient()
    client.setQueryData(postKeys.feed('for-you', []), feed([page([post('p-one')], 0), page([post('p-none')], 1)]))
    client.setQueryData(postKeys.detail('p-none'), post('p-none'))

    patchPostCache(client, 'p-none', like)

    const data = client.getQueryData<FeedData>(postKeys.feed('for-you', []))
    expect(data?.pages[1].content[0]).toMatchObject({ id: 'p-none', likedByMe: true })
    expect(client.getQueryData<PostDto>(postKeys.detail('p-none'))?.likedByMe).toBe(true)
  })

  it('patches the post in several feeds', () => {
    const client = new QueryClient()
    client.setQueryData(postKeys.feed('for-you', []), feed([page([post('p-none')], 0)]))
    client.setQueryData(postKeys.feed('nearby', ['mountains']), feed([page([post('p-none')], 0)]))

    patchPostCache(client, 'p-none', like)

    expect(client.getQueryData<FeedData>(postKeys.feed('for-you', []))?.pages[0].content[0].likedByMe).toBe(true)
    expect(client.getQueryData<FeedData>(postKeys.feed('nearby', ['mountains']))?.pages[0].content[0].likedByMe).toBe(true)
  })

  it('keeps the identity of untouched posts', () => {
    const client = new QueryClient()
    const other = post('p-one')
    const otherDetail = post('p-two')
    client.setQueryData(postKeys.feed('for-you', []), feed([page([other, post('p-none')], 0)]))
    client.setQueryData(postKeys.detail('p-two'), otherDetail)

    patchPostCache(client, 'p-none', like)

    expect(client.getQueryData<FeedData>(postKeys.feed('for-you', []))?.pages[0].content[0]).toBe(other)
    expect(client.getQueryData<PostDto>(postKeys.detail('p-two'))).toBe(otherDetail)
  })

  it('creates no cache entries when nothing is cached', () => {
    const client = new QueryClient()
    patchPostCache(client, 'p-none', like)
    expect(client.getQueryCache().getAll()).toHaveLength(0)
  })
})

describe('findPostInCache', () => {
  it('finds a post on a feed page and in a detail', () => {
    const client = new QueryClient()
    client.setQueryData(postKeys.feed('for-you', []), feed([page([post('p-one')], 0), page([post('p-none')], 1)]))
    client.setQueryData(postKeys.detail('p-two'), post('p-two'))

    expect(findPostInCache(client, 'p-none')?.id).toBe('p-none')
    expect(findPostInCache(client, 'p-two')?.id).toBe('p-two')
  })

  it('returns undefined when the post is absent', () => {
    const client = new QueryClient()
    client.setQueryData(postKeys.feed('for-you', []), feed([page([post('p-one')], 0)]))
    expect(findPostInCache(client, 'p-none')).toBeUndefined()
  })
})
