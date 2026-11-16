import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Chip } from './Chip'

describe('Chip', () => {
  it('renders a button with its label, not pressed by default', () => {
    render(<Chip>Beach</Chip>)
    const chip = screen.getByRole('button', { name: 'Beach' })
    expect(chip).toHaveAttribute('aria-pressed', 'false')
  })

  it('reports pressed state and shows a check mark when selected', () => {
    const { container } = render(<Chip selected>Beach</Chip>)
    expect(screen.getByRole('button', { name: 'Beach' })).toHaveAttribute('aria-pressed', 'true')
    expect(container.querySelector('svg')).toBeInTheDocument()
  })

  it('shows no check mark when not selected', () => {
    const { container } = render(<Chip>Beach</Chip>)
    expect(container.querySelector('svg')).not.toBeInTheDocument()
  })

  it('calls onClick when the user clicks it', async () => {
    const onClick = vi.fn()
    render(<Chip onClick={onClick}>Beach</Chip>)
    await userEvent.click(screen.getByRole('button', { name: 'Beach' }))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('does not call onClick when disabled', async () => {
    const onClick = vi.fn()
    render(<Chip disabled onClick={onClick}>Beach</Chip>)
    const chip = screen.getByRole('button', { name: 'Beach' })
    expect(chip).toBeDisabled()
    await userEvent.click(chip)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('does not submit an enclosing form (type is button)', async () => {
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault())
    render(
      <form onSubmit={onSubmit}>
        <Chip>Beach</Chip>
      </form>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Beach' }))
    expect(onSubmit).not.toHaveBeenCalled()
  })
})
