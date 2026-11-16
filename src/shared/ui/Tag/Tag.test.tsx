import { render, screen } from '@testing-library/react'
import { Star } from 'lucide-react'
import { describe, expect, it } from 'vitest'
import { Tag } from './Tag'

describe('Tag', () => {
  it('shows its label as static text, not as a button', () => {
    render(<Tag>Mountains</Tag>)
    expect(screen.getByText('Mountains')).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('renders the leading icon as decorative', () => {
    const { container } = render(<Tag icon={Star}>Featured</Tag>)
    const icon = container.querySelector('svg')
    expect(icon).toBeInTheDocument()
    expect(icon).toHaveAttribute('aria-hidden', 'true')
  })

  it('passes extra attributes through to the element', () => {
    render(<Tag data-testid="tag" title="Hint">Food</Tag>)
    expect(screen.getByTestId('tag')).toHaveAttribute('title', 'Hint')
  })
})
