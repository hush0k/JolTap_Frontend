import { describe, expect, it } from 'vitest'
import type { FeedItem } from '../model/types'
import { pinFeedItem } from './pinFeedItem'

const item = (key: string) => ({ type: 'post', key }) as unknown as FeedItem

describe('pinFeedItem', () => {
  it('puts the shared item first and removes its duplicate from the feed', () => {
    const result = pinFeedItem([item('post:a'), item('post:b'), item('post:c')], item('post:b'))
    expect(result.map((i) => i.key)).toEqual(['post:b', 'post:a', 'post:c'])
  })

  it('leaves the feed alone without a shared item', () => {
    const items = [item('post:a')]
    expect(pinFeedItem(items, null)).toBe(items)
  })
})
