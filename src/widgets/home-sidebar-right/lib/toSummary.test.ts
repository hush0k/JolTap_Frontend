import { describe, expect, it } from 'vitest'
import { userResponses } from '@/entities/user/mocks'
import { buildRankScale } from '@/shared/lib/rankScale'
import { rankResponseFixtures } from '@/shared/api/mocks/rankMocks'
import { toSummary } from './toSummary'

const scale = buildRankScale(rankResponseFixtures)

describe('toSummary', () => {
  it('builds the name from first and last name and resolves the rank level', () => {
    expect(toSummary(userResponses[0], scale)).toMatchObject({ displayName: 'Aigerim Sadykova', rank: { level: 4 } })
  })

  it('has no rank and no name for a fresh user without them', () => {
    expect(toSummary({ ...userResponses[3], firstName: null }, scale)).toMatchObject({ displayName: null, rank: null })
  })
})
