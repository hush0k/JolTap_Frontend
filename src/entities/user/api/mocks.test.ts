import { describe, expect, it } from 'vitest'
import { ranklessUserFixture, userFixtures } from '@/entities/user/mocks'

describe('user mocks', () => {
  it('ranklessUserFixture has no rank', () => {
    expect(ranklessUserFixture.rank).toBeNull()
  })

  it('ranklessUserFixture is not part of userFixtures', () => {
    expect(userFixtures.map((u) => u.id)).not.toContain(ranklessUserFixture.id)
  })
})
