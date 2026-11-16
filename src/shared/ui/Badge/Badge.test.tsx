import { render, screen } from '@testing-library/react'
import { Check } from 'lucide-react'
import { describe, expect, it } from 'vitest'
import { Badge } from './Badge'

describe('Badge', () => {
  it('shows its status text', () => {
    render(<Badge tone="ok">Confirmed</Badge>)
    expect(screen.getByText('Confirmed')).toBeInTheDocument()
  })

  it('renders the leading icon as decorative', () => {
    const { container } = render(<Badge tone="ok" icon={Check}>Confirmed</Badge>)
    const icon = container.querySelector('svg')
    expect(icon).toBeInTheDocument()
    expect(icon).toHaveAttribute('aria-hidden', 'true')
  })

  it('renders without an icon when none is given', () => {
    const { container } = render(<Badge>Idle</Badge>)
    expect(container.querySelector('svg')).not.toBeInTheDocument()
  })

  it('passes extra attributes through to the element', () => {
    render(<Badge tone="bad" role="status">Failed</Badge>)
    expect(screen.getByRole('status')).toHaveTextContent('Failed')
  })
})
