import { describe, expect, it } from 'vitest'
import { toPostDto } from './toPostDto'
import type { PostResponse } from '../model/types'

const response: PostResponse = {
  id: 'p1',
  user: { id: 'u1', nickname: 'aigerim', firstName: 'Aigerim', lastName: null, avatar: null, rankId: 'r2' },
  countryId: 'c',
  cityId: 'city',
  content: 'Hello',
  imgUrls: ['a-full.jpg', 'b-full.jpg'],
  imgThumbUrls: ['a-thumb.jpg', 'b-thumb.jpg'],
  sharedCount: 0,
  exp: 0,
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
}
const scale = [{ id: 'r1', exp: 0 }, { id: 'r2', exp: 500 }]

describe('toPostDto', () => {
  it('maps the backend post and fills the fields the backend lacks with defaults', () => {
    const post = toPostDto(response, scale, 'Almaty')
    expect(post).toMatchObject({
      text: 'Hello',
      location: 'Almaty',
      author: { username: 'aigerim', displayName: 'Aigerim', rank: { level: 2 } },
      likesCount: 0,
      likedByMe: false,
    })
    expect(post.images.map((i) => [i.url, i.thumbUrl])).toEqual([['a-full.jpg', 'a-thumb.jpg'], ['b-full.jpg', 'b-thumb.jpg']])
  })
  it('shows the lowest rank when the author rank is unknown', () => {
    expect(toPostDto(response, [], null).author.rank.level).toBe(1)
  })
})
