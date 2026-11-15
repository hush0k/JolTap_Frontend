import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { forwardRef } from 'react'
import type { FormEvent } from 'react'
import { Plus } from 'lucide-react'
import type { LucideProps } from 'lucide-react'
import { describe, expect, it, vi } from 'vitest'
import { Fab } from './Fab'

describe('Fab', () => {
  it('is a button named by aria-label with a hidden icon', () => {
    render(<Fab icon={Plus} aria-label="Create" />)
    const btn = screen.getByRole('button', { name: 'Create' })
    expect(btn.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })

  it('calls onClick on mouse click', async () => {
    const onClick = vi.fn()
    render(<Fab icon={Plus} aria-label="Create" onClick={onClick} />)
    await userEvent.click(screen.getByRole('button', { name: 'Create' }))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('calls onClick on Enter', async () => {
    const onClick = vi.fn()
    render(<Fab icon={Plus} aria-label="Create" onClick={onClick} />)
    screen.getByRole('button', { name: 'Create' }).focus()
    await userEvent.keyboard('{Enter}')
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('calls onClick on Space', async () => {
    const onClick = vi.fn()
    render(<Fab icon={Plus} aria-label="Create" onClick={onClick} />)
    screen.getByRole('button', { name: 'Create' }).focus()
    await userEvent.keyboard(' ')
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('is type="button" by default and does not submit a form', async () => {
    const onSubmit = vi.fn((event: FormEvent) => event.preventDefault())
    render(
      <form onSubmit={onSubmit}>
        <Fab icon={Plus} aria-label="Create" />
      </form>,
    )
    const btn = screen.getByRole('button', { name: 'Create' })
    expect(btn).toHaveAttribute('type', 'button')
    await userEvent.click(btn)
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('submits the form when type="submit" is passed explicitly', async () => {
    const onSubmit = vi.fn((event: FormEvent) => event.preventDefault())
    render(
      <form onSubmit={onSubmit}>
        <Fab icon={Plus} aria-label="Create" type="submit" />
      </form>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Create' }))
    expect(onSubmit).toHaveBeenCalledTimes(1)
  })

  it('does not fire onClick and is skipped by Tab when disabled', async () => {
    const onClick = vi.fn()
    render(
      <>
        <Fab icon={Plus} aria-label="Create" disabled onClick={onClick} />
        <button type="button">Next</button>
      </>,
    )
    const btn = screen.getByRole('button', { name: 'Create' })
    expect(btn).toBeDisabled()
    await userEvent.click(btn)
    expect(onClick).not.toHaveBeenCalled()
    await userEvent.tab()
    expect(screen.getByRole('button', { name: 'Next' })).toHaveFocus()
  })

  it('is busy and disabled when loading, keeps its name and shows a spinner instead of the icon', () => {
    const Icon = forwardRef<SVGSVGElement, LucideProps>((props, ref) => (
      <svg data-testid="plus-icon" ref={ref} {...props} />
    ))
    render(<Fab icon={Icon} aria-label="Create" loading />)
    const btn = screen.getByRole('button', { name: 'Create' })
    expect(btn).toHaveAttribute('aria-busy', 'true')
    expect(btn).toBeDisabled()
    expect(screen.queryByTestId('plus-icon')).not.toBeInTheDocument()
    expect(btn.querySelectorAll('svg')).toHaveLength(1)
    expect(btn.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
    expect(btn.querySelector('svg')).toHaveClass('motion-safe:animate-spin')
  })

  it('does not fire onClick while loading', async () => {
    const onClick = vi.fn()
    render(<Fab icon={Plus} aria-label="Create" loading onClick={onClick} />)
    await userEvent.click(screen.getByRole('button', { name: 'Create' }))
    expect(onClick).not.toHaveBeenCalled()
  })

  it('is not busy when not loading', () => {
    render(<Fab icon={Plus} aria-label="Create" />)
    expect(screen.getByRole('button', { name: 'Create' })).not.toHaveAttribute('aria-busy')
  })

  it('merges className with base classes instead of replacing them', () => {
    render(<Fab icon={Plus} aria-label="Create" className="ml-auto" />)
    const btn = screen.getByRole('button', { name: 'Create' })
    expect(btn).toHaveClass('ml-auto', 'size-14', 'rounded-full', 'bg-accent', 'shadow-fab')
  })

  it('uses lg (56px) size by default and md size when requested', () => {
    const { rerender } = render(<Fab icon={Plus} aria-label="Create" />)
    const btn = screen.getByRole('button', { name: 'Create' })
    expect(btn).toHaveClass('size-14')
    expect(btn).not.toHaveClass('size-12')
    rerender(<Fab icon={Plus} aria-label="Create" size="md" />)
    const small = screen.getByRole('button', { name: 'Create' })
    expect(small).toHaveClass('size-12')
    expect(small).not.toHaveClass('size-14')
  })

  it('is not positioned by itself, the consumer places it via className', () => {
    render(<Fab icon={Plus} aria-label="Create" />)
    const btn = screen.getByRole('button', { name: 'Create' })
    expect(btn).not.toHaveClass('fixed', 'absolute')
  })

  it('loading keeps accent color and shadow with no gray disabled or hover classes', () => {
    render(<Fab icon={Plus} aria-label="Create" loading />)
    const btn = screen.getByRole('button', { name: 'Create' })
    expect(btn).toHaveClass('bg-accent', 'text-on-accent', 'shadow-fab', 'cursor-wait')
    expect(btn.className).not.toMatch(/disabled-bg|disabled-ink|hover:|active:scale-95/)
  })

  it('disabled is gray without shadow and not busy', () => {
    render(<Fab icon={Plus} aria-label="Create" disabled />)
    const btn = screen.getByRole('button', { name: 'Create' })
    expect(btn).toHaveClass('bg-disabled-bg', 'text-disabled-ink', 'cursor-not-allowed')
    expect(btn).not.toHaveClass('bg-accent')
    expect(btn).not.toHaveClass('shadow-fab')
    expect(btn).not.toHaveAttribute('aria-busy')
  })

  it('idle has the pointer, hover and press effects that loading and disabled drop', () => {
    render(<Fab icon={Plus} aria-label="Create" />)
    expect(screen.getByRole('button', { name: 'Create' })).toHaveClass(
      'cursor-pointer',
      'hover:bg-accent/90',
      'active:scale-95',
    )
  })

  it('loading ignores Enter and Space from keyboard', async () => {
    const onClick = vi.fn()
    render(<Fab icon={Plus} aria-label="Create" loading onClick={onClick} />)
    const btn = screen.getByRole('button', { name: 'Create' })
    btn.focus()
    expect(btn).not.toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await userEvent.keyboard(' ')
    expect(onClick).not.toHaveBeenCalled()
  })

  it('disabled and loading together: gray look wins without shadow, spinner and aria-busy stay, click is blocked', async () => {
    const onClick = vi.fn()
    render(<Fab icon={Plus} aria-label="Create" disabled loading onClick={onClick} />)
    const btn = screen.getByRole('button', { name: 'Create' })
    expect(btn).toBeDisabled()
    expect(btn).toHaveClass('bg-disabled-bg', 'text-disabled-ink', 'cursor-not-allowed')
    expect(btn).not.toHaveClass('bg-accent', 'cursor-wait', 'shadow-fab')
    expect(btn).toHaveAttribute('aria-busy', 'true')
    expect(btn.querySelector('svg')).toHaveClass('motion-safe:animate-spin')
    await userEvent.click(btn)
    expect(onClick).not.toHaveBeenCalled()
  })
})
