import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { Switch } from './Switch'
import source from './Switch.tsx?raw'

function Controlled({ onChange }: { onChange?: (checked: boolean) => void }) {
  const [checked, setChecked] = useState(false)
  return (
    <Switch
      label="Notifications"
      checked={checked}
      onChange={(e) => {
        setChecked(e.target.checked)
        onChange?.(e.target.checked)
      }}
    />
  )
}

describe('Switch', () => {
  it('has the switch role with the label as its name', () => {
    render(<Switch label="Notifications" />)
    expect(screen.getByRole('switch', { name: 'Notifications' })).not.toBeChecked()
  })

  it('toggles on click and calls onChange', async () => {
    const onChange = vi.fn()
    render(<Switch label="Notifications" onChange={onChange} />)
    await userEvent.click(screen.getByRole('switch'))
    expect(screen.getByRole('switch')).toBeChecked()
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it('toggles with the space key', async () => {
    render(<Switch label="Notifications" />)
    await userEvent.tab()
    await userEvent.keyboard(' ')
    expect(screen.getByRole('switch')).toBeChecked()
  })

  it('toggles when the label text is clicked', async () => {
    render(<Switch label="Notifications" />)
    await userEvent.click(screen.getByText('Notifications'))
    expect(screen.getByRole('switch')).toBeChecked()
  })

  it('follows the parent state when controlled', async () => {
    render(<Controlled />)
    await userEvent.click(screen.getByRole('switch'))
    expect(screen.getByRole('switch')).toBeChecked()
    await userEvent.click(screen.getByRole('switch'))
    expect(screen.getByRole('switch')).not.toBeChecked()
  })

  it('does not change when controlled and the parent ignores onChange', async () => {
    render(<Switch label="Notifications" checked={false} onChange={() => {}} />)
    await userEvent.click(screen.getByRole('switch'))
    expect(screen.getByRole('switch')).not.toBeChecked()
  })

  it('does not toggle when disabled', async () => {
    const onChange = vi.fn()
    render(<Switch label="Notifications" disabled onChange={onChange} />)
    await userEvent.click(screen.getByText('Notifications'))
    expect(screen.getByRole('switch')).toBeDisabled()
    expect(screen.getByRole('switch')).not.toBeChecked()
    expect(onChange).not.toHaveBeenCalled()
  })

  it('cannot be focused or toggled with the keyboard when disabled', async () => {
    const onChange = vi.fn()
    render(<Switch label="Notifications" disabled onChange={onChange} />)
    await userEvent.tab()
    expect(screen.getByRole('switch')).not.toHaveFocus()
    await userEvent.keyboard(' ')
    expect(screen.getByRole('switch')).not.toBeChecked()
    expect(onChange).not.toHaveBeenCalled()
  })

  it('stays on when disabled and checked, so it cannot be turned off', async () => {
    const onChange = vi.fn()
    render(<Switch label="Notifications" disabled checked onChange={onChange} />)
    await userEvent.click(screen.getByRole('switch'))
    expect(screen.getByRole('switch')).toBeChecked()
    expect(onChange).not.toHaveBeenCalled()
  })

  it('renders as on when it starts checked', () => {
    render(<Switch label="Notifications" defaultChecked />)
    expect(screen.getByRole('switch')).toBeChecked()
  })

  it('turns off on a second click when uncontrolled', async () => {
    render(<Switch label="Notifications" />)
    await userEvent.click(screen.getByRole('switch'))
    await userEvent.click(screen.getByRole('switch'))
    expect(screen.getByRole('switch')).not.toBeChecked()
  })

  it('applies className to the outer element', () => {
    const { container } = render(<Switch label="Notifications" className="mt-4" />)
    expect(container.firstElementChild).toHaveClass('mt-4')
  })

  it('uses aria-label as the name when there is no label', () => {
    render(<Switch aria-label="Dark mode" />)
    expect(screen.getByRole('switch', { name: 'Dark mode' })).toBeInTheDocument()
  })

  it('has no hardcoded hex colors in the source', () => {
    expect(source).not.toMatch(/#[0-9a-f]{3,8}\b/i)
  })
})
