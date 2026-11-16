import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderWithI18n } from '@/shared/lib/testing'
import { RouteFallback } from './RouteFallback.tsx'

describe('RouteFallback', () => {
  it('is announced to screen readers as a loading status', () => {
    renderWithI18n(<RouteFallback />)

    const status = screen.getByRole('status')
    expect(status).toHaveAttribute('aria-busy', 'true')
    expect(status).toHaveTextContent('Loading')
  })

  it('shows only decorative placeholder blocks inside the status region', () => {
    renderWithI18n(<RouteFallback />)

    const status = screen.getByRole('status')
    const blocks = status.querySelectorAll('[aria-hidden="true"]')
    expect(blocks.length).toBeGreaterThan(0)
    blocks.forEach((block) => expect(block).toBeEmptyDOMElement())
    expect(within(status).queryByRole('heading')).not.toBeInTheDocument()
  })

  it('renders exactly one loading status', () => {
    renderWithI18n(<RouteFallback />)

    expect(screen.getAllByRole('status')).toHaveLength(1)
  })
})
