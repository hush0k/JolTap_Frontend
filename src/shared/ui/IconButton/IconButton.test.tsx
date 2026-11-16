import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { FormEvent } from 'react'
import { Plus } from 'lucide-react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { IconButton } from './IconButton'

describe('IconButton', () => {
  it('is a button named by aria-label with a hidden icon', () => {
    render(<IconButton icon={Plus} aria-label="Add" />)
    const btn = screen.getByRole('button', { name: 'Add' })
    expect(btn.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })

  it('calls onClick on click, Enter and Space', async () => {
    const onClick = vi.fn()
    render(<IconButton icon={Plus} aria-label="Add" onClick={onClick} />)
    const btn = screen.getByRole('button', { name: 'Add' })
    await userEvent.click(btn)
    btn.focus()
    await userEvent.keyboard('{Enter}')
    await userEvent.keyboard(' ')
    expect(onClick).toHaveBeenCalledTimes(3)
  })

  it('does not submit a form by default but submits with type="submit"', async () => {
    const onSubmit = vi.fn((event: FormEvent) => event.preventDefault())
    const { rerender } = render(
      <form onSubmit={onSubmit}>
        <IconButton icon={Plus} aria-label="Add" />
      </form>,
    )
    expect(screen.getByRole('button', { name: 'Add' })).toHaveAttribute('type', 'button')
    await userEvent.click(screen.getByRole('button', { name: 'Add' }))
    expect(onSubmit).not.toHaveBeenCalled()
    rerender(
      <form onSubmit={onSubmit}>
        <IconButton icon={Plus} aria-label="Add" type="submit" />
      </form>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Add' }))
    expect(onSubmit).toHaveBeenCalledTimes(1)
  })

  it('does not fire onClick when disabled', async () => {
    const onClick = vi.fn()
    render(<IconButton icon={Plus} aria-label="Add" disabled onClick={onClick} />)
    const btn = screen.getByRole('button', { name: 'Add' })
    expect(btn).toBeDisabled()
    await userEvent.click(btn)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('shows a spinner, is busy and disabled when loading', () => {
    const { rerender } = render(<IconButton icon={Plus} aria-label="Add" />)
    expect(screen.getByRole('button', { name: 'Add' })).not.toHaveAttribute('aria-busy')
    rerender(<IconButton icon={Plus} aria-label="Add" loading />)
    const btn = screen.getByRole('button', { name: 'Add' })
    expect(btn).toHaveAttribute('aria-busy', 'true')
    expect(btn).toBeDisabled()
    expect(screen.getByTestId('icon-button-spinner')).toBeInTheDocument()
  })

  it('md is 44px with field radius, sm is 36px with expanded hit area', () => {
    render(
      <>
        <IconButton icon={Plus} aria-label="Medium" />
        <IconButton icon={Plus} aria-label="Small" size="sm" />
      </>,
    )
    const md = screen.getByRole('button', { name: 'Medium' })
    const sm = screen.getByRole('button', { name: 'Small' })
    expect(md).toHaveClass('size-11', 'rounded-field')
    expect(sm).toHaveClass('size-9', 'relative', 'before:-inset-1', 'rounded-field')
    expect(md).not.toHaveClass('rounded-full')
    expect(sm).not.toHaveClass('rounded-full')
  })

  it('applies variant classes, text by default', () => {
    render(
      <>
        <IconButton icon={Plus} aria-label="Default" />
        <IconButton icon={Plus} aria-label="Primary" variant="primary" />
        <IconButton icon={Plus} aria-label="Outline" variant="outline" />
      </>,
    )
    expect(screen.getByRole('button', { name: 'Default' })).toHaveClass('bg-transparent', 'text-ink')
    expect(screen.getByRole('button', { name: 'Primary' })).toHaveClass('bg-primary', 'text-on-primary')
    expect(screen.getByRole('button', { name: 'Outline' })).toHaveClass('border-border-strong')
  })

  it('respects reduced motion for the press effect', () => {
    render(<IconButton icon={Plus} aria-label="Add" />)
    expect(screen.getByRole('button', { name: 'Add' })).toHaveClass('motion-reduce:active:scale-100')
  })

  it('passes className through', () => {
    render(<IconButton icon={Plus} aria-label="Add" className="custom-class" />)
    expect(screen.getByRole('button', { name: 'Add' })).toHaveClass('custom-class')
  })

  it('is focusable with Tab', async () => {
    render(<IconButton icon={Plus} aria-label="Add" />)
    await userEvent.tab()
    expect(screen.getByRole('button', { name: 'Add' })).toHaveFocus()
  })

  it('does not fire onClick by mouse or keyboard while loading', async () => {
    const onClick = vi.fn()
    render(<IconButton icon={Plus} aria-label="Add" loading onClick={onClick} />)
    const btn = screen.getByRole('button', { name: 'Add' })
    await userEvent.click(btn)
    btn.focus()
    await userEvent.keyboard('{Enter}')
    await userEvent.keyboard(' ')
    expect(onClick).not.toHaveBeenCalled()
  })

  it('keeps its accessible name while loading and replaces the icon with a spinner', () => {
    render(<IconButton icon={Plus} aria-label="Add" loading />)
    const btn = screen.getByRole('button', { name: 'Add' })
    const svgs = btn.querySelectorAll('svg')
    expect(svgs).toHaveLength(1)
    expect(svgs[0]).toBe(screen.getByTestId('icon-button-spinner'))
    expect(svgs[0]).toHaveAttribute('aria-hidden', 'true')
  })

  it('spins the spinner only when motion is allowed', () => {
    render(<IconButton icon={Plus} aria-label="Add" loading />)
    expect(screen.getByTestId('icon-button-spinner')).toHaveClass('motion-safe:animate-spin')
    expect(screen.getByTestId('icon-button-spinner')).not.toHaveClass('animate-spin')
  })

  it('is skipped by Tab when disabled or loading', async () => {
    render(
      <>
        <IconButton icon={Plus} aria-label="Before" />
        <IconButton icon={Plus} aria-label="Disabled" disabled />
        <IconButton icon={Plus} aria-label="Loading" loading />
        <IconButton icon={Plus} aria-label="After" />
      </>,
    )
    await userEvent.tab()
    expect(screen.getByRole('button', { name: 'Before' })).toHaveFocus()
    await userEvent.tab()
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus()
  })

  it('renders a 16px icon in sm and a 20px icon in md', () => {
    render(
      <>
        <IconButton icon={Plus} aria-label="Medium" />
        <IconButton icon={Plus} aria-label="Small" size="sm" />
      </>,
    )
    expect(screen.getByRole('button', { name: 'Medium' }).querySelector('svg')).toHaveClass('size-5')
    expect(screen.getByRole('button', { name: 'Small' }).querySelector('svg')).toHaveClass('size-4')
  })

  it('loading keeps the variant colors and has no gray disabled or hover classes', () => {
    render(<IconButton icon={Plus} aria-label="Add" variant="primary" loading />)
    const btn = screen.getByRole('button', { name: 'Add' })
    expect(btn).toHaveClass('bg-primary', 'text-on-primary', 'cursor-wait')
    expect(btn.className).not.toMatch(/disabled-bg|disabled-ink|hover:|active:scale-95/)
  })

  it('disabled is gray and not busy', () => {
    render(<IconButton icon={Plus} aria-label="Add" variant="primary" disabled />)
    const btn = screen.getByRole('button', { name: 'Add' })
    expect(btn).toHaveClass('bg-disabled-bg', 'text-disabled-ink', 'cursor-not-allowed')
    expect(btn).not.toHaveClass('bg-primary')
    expect(btn).not.toHaveAttribute('aria-busy')
  })

  it('idle has the pointer, hover and press effects that loading and disabled drop', () => {
    render(<IconButton icon={Plus} aria-label="Add" variant="primary" />)
    expect(screen.getByRole('button', { name: 'Add' })).toHaveClass(
      'cursor-pointer',
      'hover:bg-primary/90',
      'active:scale-95',
    )
  })

  it.each([
    ['primary', ['bg-primary', 'text-on-primary']],
    ['outline', ['border-border-strong', 'text-ink']],
    ['text', ['text-ink']],
  ] as const)('loading %s keeps its own colors, shows cursor-wait and no hover', (variant, colors) => {
    render(<IconButton icon={Plus} aria-label="Add" variant={variant} loading />)
    const btn = screen.getByRole('button', { name: 'Add' })
    expect(btn).toHaveClass(...colors, 'cursor-wait')
    expect(btn).not.toHaveClass('cursor-pointer', 'bg-disabled-bg', 'text-disabled-ink')
    expect(btn.className).not.toMatch(/hover:|active:scale-95/)
  })

  it('disabled and loading together: gray look wins, spinner and aria-busy stay, click is blocked', async () => {
    const onClick = vi.fn()
    render(<IconButton icon={Plus} aria-label="Add" variant="primary" disabled loading onClick={onClick} />)
    const btn = screen.getByRole('button', { name: 'Add' })
    expect(btn).toBeDisabled()
    expect(btn).toHaveClass('bg-disabled-bg', 'text-disabled-ink', 'cursor-not-allowed')
    expect(btn).not.toHaveClass('bg-primary', 'cursor-wait')
    expect(btn).toHaveAttribute('aria-busy', 'true')
    expect(screen.getByTestId('icon-button-spinner')).toBeInTheDocument()
    await userEvent.click(btn)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('uses on-scrim colors with tone="onScrim" and keeps the default tone otherwise', () => {
    const { rerender } = render(<IconButton icon={Plus} aria-label="Add" tone="onScrim" />)
    const btn = screen.getByRole('button', { name: 'Add' })
    expect(btn).toHaveClass('text-on-scrim', 'hover:bg-on-scrim/15')
    expect(btn).not.toHaveClass('text-ink')
    rerender(<IconButton icon={Plus} aria-label="Add" />)
    expect(screen.getByRole('button', { name: 'Add' })).toHaveClass('text-ink')
  })

  it('has its own disabled look on dark background with tone="onScrim"', () => {
    render(<IconButton icon={Plus} aria-label="Add" tone="onScrim" disabled />)
    const btn = screen.getByRole('button', { name: 'Add' })
    expect(btn).toBeDisabled()
    expect(btn).not.toHaveClass('text-disabled-ink')
    expect(btn).not.toHaveClass('hover:bg-on-scrim/15')
  })

  it('shape="round" is a circle instead of a field-radius square', () => {
    render(<IconButton icon={Plus} aria-label="Add" shape="round" />)
    const btn = screen.getByRole('button', { name: 'Add' })
    expect(btn).toHaveClass('rounded-full')
    expect(btn).not.toHaveClass('rounded-field')
  })

  it('lg is 40px visually with a 44px hit area', () => {
    render(<IconButton icon={Plus} aria-label="Add" size="lg" />)
    expect(screen.getByRole('button', { name: 'Add' })).toHaveClass('size-10', 'relative', 'before:-inset-0.5')
  })

  it('bordered has a hairline border and a transparent background', () => {
    render(<IconButton icon={Plus} aria-label="Add" variant="bordered" />)
    expect(screen.getByRole('button', { name: 'Add' })).toHaveClass('border', 'border-hairline', 'bg-transparent')
  })

  it('accent uses the mustard background with ink text', () => {
    render(<IconButton icon={Plus} aria-label="Add" variant="accent" />)
    expect(screen.getByRole('button', { name: 'Add' })).toHaveClass('bg-mustard-400', 'text-ink')
  })

  it('accent has no hover style', () => {
    render(<IconButton icon={Plus} aria-label="Add" variant="accent" />)
    expect(screen.getByRole('button', { name: 'Add' }).className).not.toMatch(/hover:/)
  })

  it('accent turns gray when disabled', () => {
    render(<IconButton icon={Plus} aria-label="Add" variant="accent" disabled />)
    const btn = screen.getByRole('button', { name: 'Add' })
    expect(btn).toHaveClass('bg-disabled-bg', 'text-disabled-ink')
    expect(btn).not.toHaveClass('bg-mustard-400')
  })

  it('renders a link with href, aria-label, hidden icon and the same styling when `to` is set', () => {
    render(
      <MemoryRouter>
        <IconButton icon={Plus} aria-label="Go" to="/somewhere" variant="primary" size="sm" shape="round" />
      </MemoryRouter>,
    )
    const link = screen.getByRole('link', { name: 'Go' })
    expect(link).toHaveAttribute('href', '/somewhere')
    expect(link.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
    expect(link).toHaveClass('size-9', 'rounded-full', 'bg-primary', 'text-on-primary')
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('navigates to the `to` route on click in link mode', async () => {
    render(
      <MemoryRouter initialEntries={['/start']}>
        <Routes>
          <Route
            path="/start"
            element={<IconButton icon={Plus} aria-label="Go next" to="/next" />}
          />
          <Route path="/next" element={<p>Next page</p>} />
        </Routes>
      </MemoryRouter>,
    )
    await userEvent.click(screen.getByRole('link', { name: 'Go next' }))
    expect(screen.getByText('Next page')).toBeInTheDocument()
  })

  it('calls onClick in link mode and still navigates', async () => {
    const onClick = vi.fn()
    render(
      <MemoryRouter initialEntries={['/start']}>
        <Routes>
          <Route
            path="/start"
            element={<IconButton icon={Plus} aria-label="Go next" to="/next" onClick={onClick} />}
          />
          <Route path="/next" element={<p>Next page</p>} />
        </Routes>
      </MemoryRouter>,
    )
    await userEvent.click(screen.getByRole('link', { name: 'Go next' }))
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(screen.getByText('Next page')).toBeInTheDocument()
  })

  it('link mode is focusable with Tab and does not get button-only attributes', async () => {
    render(
      <MemoryRouter>
        <IconButton icon={Plus} aria-label="Go" to="/somewhere" />
      </MemoryRouter>,
    )
    await userEvent.tab()
    const link = screen.getByRole('link', { name: 'Go' })
    expect(link).toHaveFocus()
    expect(link).not.toHaveAttribute('type')
    expect(link).not.toHaveAttribute('disabled')
    expect(link).not.toHaveAttribute('aria-busy')
  })

  it('link mode applies the custom className and the on-scrim tone', () => {
    render(
      <MemoryRouter>
        <IconButton icon={Plus} aria-label="Go" to="/somewhere" className="custom-class" tone="onScrim" />
      </MemoryRouter>,
    )
    const link = screen.getByRole('link', { name: 'Go' })
    expect(link).toHaveClass('custom-class', 'text-on-scrim', 'rounded-field')
    expect(link).not.toHaveClass('text-ink')
  })

  it('link mode without `to` falls back to a button', () => {
    render(<IconButton icon={Plus} aria-label="Add" />)
    expect(screen.getByRole('button', { name: 'Add' })).toBeInTheDocument()
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })
})
