import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { CounterBadge } from './CounterBadge'

describe('CounterBadge', () => {
  it('renders nothing when there is no count', () => {
    const { container } = render(<CounterBadge />)
    expect(container).toBeEmptyDOMElement()
  })

  it('renders nothing for a zero or negative count', () => {
    const { container, rerender } = render(<CounterBadge count={0} />)
    expect(container).toBeEmptyDOMElement()
    rerender(<CounterBadge count={-3} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('shows the exact count', () => {
    render(<CounterBadge count={7} />)
    expect(screen.getByText('7')).toBeInTheDocument()
  })

  it('caps the count at 99+ by default', () => {
    render(<CounterBadge count={99} />)
    expect(screen.getByText('99')).toBeInTheDocument()
  })

  it('shows max+ when the count exceeds max', () => {
    render(<CounterBadge count={100} />)
    expect(screen.getByText('99+')).toBeInTheDocument()
  })

  it('respects a custom max', () => {
    render(<CounterBadge count={10} max={9} />)
    expect(screen.getByText('9+')).toBeInTheDocument()
  })

  it('renders a dot without any number', () => {
    const { container } = render(<CounterBadge dot />)
    expect(container.firstChild).toBeInTheDocument()
    expect(container.textContent).toBe('')
  })

  it('shows the dot even when count is zero', () => {
    const { container } = render(<CounterBadge dot count={0} />)
    expect(container.firstChild).toBeInTheDocument()
  })

  it('keeps the count out of the number when dot is set', () => {
    render(<CounterBadge dot count={5} />)
    expect(screen.queryByText('5')).not.toBeInTheDocument()
  })
})
