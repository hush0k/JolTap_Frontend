import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderWithI18n } from '../lib/testing'
import { PostCardSkeleton } from './PostCardSkeleton'

describe('PostCardSkeleton', () => {
  it('is announced as a busy status region', () => {
    renderWithI18n(<PostCardSkeleton />)
    expect(screen.getByRole('status')).toHaveAttribute('aria-busy', 'true')
  })
})
