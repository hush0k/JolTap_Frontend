import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { FormEvent } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { Button } from './Button'

describe('Button', () => {
  it('calls onClick when clicked', async () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Save</Button>)
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('calls onClick on Enter when focused', async () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Save</Button>)
    screen.getByRole('button', { name: 'Save' }).focus()
    await userEvent.keyboard('{Enter}')
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('has type="button" by default', () => {
    render(<Button>Save</Button>)
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('type', 'button')
  })

  it('does not submit a surrounding form by default', async () => {
    const onSubmit = vi.fn((event: FormEvent) => event.preventDefault())
    render(
      <form onSubmit={onSubmit}>
        <Button>Save</Button>
      </form>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('submits a surrounding form when type="submit"', async () => {
    const onSubmit = vi.fn((event: FormEvent) => event.preventDefault())
    render(
      <form onSubmit={onSubmit}>
        <Button type="submit">Send</Button>
      </form>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Send' }))
    expect(onSubmit).toHaveBeenCalledTimes(1)
  })

  it('does not fire onClick when disabled', async () => {
    const onClick = vi.fn()
    render(<Button disabled onClick={onClick}>Save</Button>)
    const btn = screen.getByRole('button', { name: 'Save' })
    expect(btn).toBeDisabled()
    await userEvent.click(btn)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('lg and md are 48px tall with field radius', () => {
    render(<><Button size="lg">Large</Button><Button size="md">Medium</Button></>)
    for (const name of ['Large', 'Medium']) {
      const btn = screen.getByRole('button', { name })
      expect(btn).toHaveClass('h-12', 'rounded-field')
      expect(btn).not.toHaveClass('rounded-full')
      expect(btn).not.toHaveClass('rounded-pill')
    }
  })

  it('sm is visually 36px with an expanded 44px hit area', () => {
    render(<Button size="sm">Small</Button>)
    const btn = screen.getByRole('button', { name: 'Small' })
    expect(btn).toHaveClass('h-9', 'rounded-field', 'relative', 'before:-inset-y-1')
    expect(btn).not.toHaveClass('h-8')
  })

  it('fits its content by default and fills the container with fit="full"', () => {
    render(
      <>
        <Button>Fit</Button>
        <Button fit="full">Full</Button>
      </>,
    )
    expect(screen.getByRole('button', { name: 'Fit' })).toHaveClass('w-fit')
    expect(screen.getByRole('button', { name: 'Full' })).toHaveClass('w-full')
  })

  it('renders every variant with an accessible name', () => {
    render(
      <>
        <Button variant="primary">A</Button>
        <Button variant="outline">B</Button>
        <Button variant="text">C</Button>
      </>,
    )
    for (const name of ['A', 'B', 'C']) {
      expect(screen.getByRole('button', { name })).toBeInTheDocument()
    }
  })

  it('primary is filled, outline has a border, text has neither', () => {
    render(
      <>
        <Button variant="primary">A</Button>
        <Button variant="outline">B</Button>
        <Button variant="text">C</Button>
      </>,
    )
    const primary = screen.getByRole('button', { name: 'A' })
    const outline = screen.getByRole('button', { name: 'B' })
    const text = screen.getByRole('button', { name: 'C' })
    expect(primary).toHaveClass('bg-primary')
    expect(outline).toHaveClass('border', 'border-border-strong')
    expect(outline).not.toHaveClass('bg-primary')
    expect(text).not.toHaveClass('border', 'bg-primary')
  })

  it('passes className and type through', () => {
    render(<Button type="submit" className="custom">Send</Button>)
    const btn = screen.getByRole('button', { name: 'Send' })
    expect(btn).toHaveAttribute('type', 'submit')
    expect(btn).toHaveClass('custom')
  })

  it('loading sets aria-busy, disables and blocks click, label stays visible', async () => {
    const onClick = vi.fn()
    render(<Button loading onClick={onClick}>Save</Button>)
    const btn = screen.getByRole('button', { name: 'Save' })
    expect(btn).toHaveAttribute('aria-busy', 'true')
    expect(btn).toBeDisabled()
    await userEvent.click(btn)
    expect(onClick).not.toHaveBeenCalled()
    expect(screen.getByText('Save')).toBeVisible()
  })

  it('does not set aria-busy when not loading', () => {
    render(<Button>Save</Button>)
    expect(screen.getByRole('button', { name: 'Save' })).not.toHaveAttribute('aria-busy')
  })

  it('shows a spinner in place of iconLeft while loading', () => {
    render(<Button loading iconLeft={<span data-testid="left" />}>Save</Button>)
    const btn = screen.getByRole('button', { name: 'Save' })
    expect(screen.queryByTestId('left')).not.toBeInTheDocument()
    expect(btn.querySelector('svg')).toBeInTheDocument()
  })

  it('renders iconLeft before and iconRight after the label', () => {
    render(<Button iconLeft={<span data-testid="left" />} iconRight={<span data-testid="right" />}>Go</Button>)
    const btn = screen.getByRole('button', { name: 'Go' })
    expect(btn.firstElementChild).toBe(screen.getByTestId('left'))
    expect(btn.lastElementChild).toBe(screen.getByTestId('right'))
    expect(btn).toHaveTextContent('Go')
  })

  it('loading keeps the variant colors and has no gray disabled or hover classes', () => {
    render(<Button loading>Save</Button>)
    const btn = screen.getByRole('button', { name: 'Save' })
    expect(btn).toBeDisabled()
    expect(btn).toHaveClass('bg-primary', 'text-on-primary', 'cursor-wait')
    expect(btn.className).not.toMatch(/disabled-bg|disabled-ink|hover:|active:scale-95/)
  })

  it('disabled is gray, not loading-colored, and blocks click', async () => {
    const onClick = vi.fn()
    render(<Button disabled onClick={onClick}>Save</Button>)
    const btn = screen.getByRole('button', { name: 'Save' })
    expect(btn).toHaveClass('bg-disabled-bg', 'text-disabled-ink', 'cursor-not-allowed')
    expect(btn).not.toHaveClass('bg-primary')
    expect(btn).not.toHaveAttribute('aria-busy')
    await userEvent.click(btn)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('idle has the pointer, hover and press effects that loading and disabled drop', () => {
    render(<Button>Save</Button>)
    expect(screen.getByRole('button', { name: 'Save' })).toHaveClass(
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
    render(<Button variant={variant} loading>Save</Button>)
    const btn = screen.getByRole('button', { name: 'Save' })
    expect(btn).toHaveClass(...colors, 'cursor-wait')
    expect(btn).not.toHaveClass('cursor-pointer', 'bg-disabled-bg', 'text-disabled-ink')
    expect(btn.className).not.toMatch(/hover:|active:scale-95/)
  })

  it('loading spinner is hidden from assistants and spins only when motion is allowed', () => {
    render(<Button loading>Save</Button>)
    const spinner = screen.getByRole('button', { name: 'Save' }).querySelector('svg')
    expect(spinner).toHaveAttribute('aria-hidden', 'true')
    expect(spinner).toHaveClass('motion-safe:animate-spin')
    expect(spinner).not.toHaveClass('animate-spin')
  })

  it('loading ignores Enter from keyboard and does not submit the form', async () => {
    const onClick = vi.fn()
    const onSubmit = vi.fn((event: FormEvent) => event.preventDefault())
    render(
      <form onSubmit={onSubmit}>
        <Button type="submit" loading onClick={onClick}>Send</Button>
      </form>,
    )
    const btn = screen.getByRole('button', { name: 'Send' })
    btn.focus()
    expect(btn).not.toHaveFocus()
    await userEvent.keyboard('{Enter}')
    expect(onClick).not.toHaveBeenCalled()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('disabled and loading together: gray look wins, spinner and aria-busy stay, click is blocked', async () => {
    const onClick = vi.fn()
    render(<Button disabled loading onClick={onClick}>Save</Button>)
    const btn = screen.getByRole('button', { name: 'Save' })
    expect(btn).toBeDisabled()
    expect(btn).toHaveClass('bg-disabled-bg', 'text-disabled-ink', 'cursor-not-allowed')
    expect(btn).not.toHaveClass('bg-primary', 'cursor-wait', 'cursor-pointer')
    expect(btn).toHaveAttribute('aria-busy', 'true')
    expect(btn.querySelector('svg')).toBeInTheDocument()
    await userEvent.click(btn)
    expect(onClick).not.toHaveBeenCalled()
  })
})
