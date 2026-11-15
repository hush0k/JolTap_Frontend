import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { Checkbox } from './Checkbox'

// Controlled wrapper: the parent owns the state and updates checked in response to onChange
function Controlled({ initial = false, onChange }: { initial?: boolean; onChange?: (checked: boolean) => void }) {
  const [checked, setChecked] = useState(initial)
  return (
    <Checkbox
      label="Agree"
      checked={checked}
      onChange={(e) => {
        setChecked(e.target.checked)
        onChange?.(e.target.checked)
      }}
    />
  )
}

describe('Checkbox', () => {
  describe('toggling by click', () => {
    it('toggles when the label text is clicked and calls onChange', async () => {
      const onChange = vi.fn()
      render(<Checkbox label="Agree" onChange={onChange} />)
      await userEvent.click(screen.getByText('Agree'))
      expect(screen.getByRole('checkbox', { name: 'Agree' })).toBeChecked()
      expect(onChange).toHaveBeenCalledTimes(1)
    })

    it('unchecks on the second click and calls onChange again', async () => {
      const onChange = vi.fn()
      render(<Checkbox label="Agree" onChange={onChange} />)
      await userEvent.click(screen.getByText('Agree'))
      await userEvent.click(screen.getByText('Agree'))
      expect(screen.getByRole('checkbox')).not.toBeChecked()
      expect(onChange).toHaveBeenCalledTimes(2)
    })

    it('toggles when the input itself is clicked', async () => {
      render(<Checkbox label="Agree" />)
      await userEvent.click(screen.getByRole('checkbox'))
      expect(screen.getByRole('checkbox')).toBeChecked()
    })
  })

  describe('keyboard', () => {
    it('toggles with Space', async () => {
      render(<Checkbox label="Agree" />)
      await userEvent.tab()
      await userEvent.keyboard(' ')
      expect(screen.getByRole('checkbox')).toBeChecked()
    })

    it('calls onChange on Space and toggles back on the next Space', async () => {
      const onChange = vi.fn()
      render(<Checkbox label="Agree" onChange={onChange} />)
      await userEvent.tab()
      await userEvent.keyboard(' ')
      await userEvent.keyboard(' ')
      expect(screen.getByRole('checkbox')).not.toBeChecked()
      expect(onChange).toHaveBeenCalledTimes(2)
    })

    it('is reachable with Tab when enabled', async () => {
      render(<Checkbox label="Agree" />)
      await userEvent.tab()
      expect(screen.getByRole('checkbox')).toHaveFocus()
    })
  })

  describe('disabled', () => {
    it('does not toggle when the label is clicked', async () => {
      const onChange = vi.fn()
      render(<Checkbox label="Agree" disabled onChange={onChange} />)
      await userEvent.click(screen.getByText('Agree'))
      expect(screen.getByRole('checkbox')).not.toBeChecked()
      expect(onChange).not.toHaveBeenCalled()
    })

    it('does not toggle when the input is clicked directly', async () => {
      const onChange = vi.fn()
      render(<Checkbox label="Agree" disabled onChange={onChange} />)
      await userEvent.click(screen.getByRole('checkbox'))
      expect(screen.getByRole('checkbox')).not.toBeChecked()
      expect(onChange).not.toHaveBeenCalled()
    })

    it('cannot be focused and does not toggle with Space', async () => {
      render(<Checkbox label="Agree" disabled />)
      await userEvent.tab()
      expect(screen.getByRole('checkbox')).not.toHaveFocus()
      await userEvent.keyboard(' ')
      expect(screen.getByRole('checkbox')).not.toBeChecked()
    })

    it('is exposed as disabled to assistive technology', () => {
      render(<Checkbox label="Agree" disabled />)
      expect(screen.getByRole('checkbox', { name: 'Agree' })).toBeDisabled()
    })
  })

  describe('indeterminate', () => {
    it('sets the DOM indeterminate property', () => {
      render(<Checkbox label="All" indeterminate />)
      const input = screen.getByRole('checkbox') as HTMLInputElement
      expect(input.indeterminate).toBe(true)
      expect(input).toBePartiallyChecked()
    })

    it('clears the indeterminate state when the prop is turned off', () => {
      const { rerender } = render(<Checkbox label="All" indeterminate />)
      rerender(<Checkbox label="All" indeterminate={false} />)
      const input = screen.getByRole('checkbox') as HTMLInputElement
      expect(input.indeterminate).toBe(false)
    })

    it('does not set the mixed state by default', () => {
      render(<Checkbox label="All" />)
      const input = screen.getByRole('checkbox') as HTMLInputElement
      expect(input.indeterminate).toBe(false)
    })

    it('keeps checked false while indeterminate', () => {
      render(<Checkbox label="All" indeterminate />)
      expect(screen.getByRole('checkbox')).not.toBeChecked()
    })

    it('drops the mixed state once the user clicks and the parent resets indeterminate', async () => {
      function SelectAll() {
        const [indeterminate, setIndeterminate] = useState(true)
        return (
          <Checkbox
            label="All"
            indeterminate={indeterminate}
            onChange={() => setIndeterminate(false)}
          />
        )
      }
      render(<SelectAll />)
      await userEvent.click(screen.getByText('All'))
      const input = screen.getByRole('checkbox') as HTMLInputElement
      expect(input).toBeChecked()
      expect(input.indeterminate).toBe(false)
    })
  })

  describe('error', () => {
    it('shows the error text and links it to the input', () => {
      render(<Checkbox label="Agree" error="Required" />)
      const input = screen.getByRole('checkbox')
      expect(screen.getByRole('alert')).toHaveTextContent('Required')
      expect(input).toHaveAttribute('aria-invalid', 'true')
      expect(input.getAttribute('aria-describedby')).toBe(screen.getByRole('alert').id)
    })

    it('exposes the error as the accessible description of the checkbox', () => {
      render(<Checkbox label="Agree" error="Required" />)
      expect(screen.getByRole('checkbox', { name: 'Agree' })).toHaveAccessibleDescription('Required')
    })

    it('keeps the label as the accessible name when there is an error', () => {
      render(<Checkbox label="Agree" error="Required" />)
      expect(screen.getByRole('checkbox', { name: 'Agree' })).toBeInTheDocument()
    })

    it('keeps the consumer aria-describedby alongside the error id', () => {
      render(<Checkbox label="Agree" error="Required" aria-describedby="hint-id" />)
      const describedBy = screen.getByRole('checkbox').getAttribute('aria-describedby') ?? ''
      expect(describedBy.split(' ')).toEqual(
        expect.arrayContaining(['hint-id', screen.getByRole('alert').id]),
      )
    })

    it('does not show an error or aria-invalid when there is no error', () => {
      render(<Checkbox label="Agree" />)
      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
      expect(screen.getByRole('checkbox')).not.toHaveAttribute('aria-invalid', 'true')
    })

    it('still toggles on click while showing an error', async () => {
      render(<Checkbox label="Agree" error="Required" />)
      await userEvent.click(screen.getByText('Agree'))
      expect(screen.getByRole('checkbox')).toBeChecked()
      expect(screen.getByRole('alert')).toHaveTextContent('Required')
    })

    it('removes the error when the prop is cleared', () => {
      const { rerender } = render(<Checkbox label="Agree" error="Required" />)
      rerender(<Checkbox label="Agree" />)
      expect(screen.queryByText('Required')).not.toBeInTheDocument()
      expect(screen.getByRole('checkbox')).not.toHaveAttribute('aria-invalid', 'true')
    })

    it('does not show the error text when disabled', () => {
      render(<Checkbox label="Agree" error="Required" disabled />)
      expect(screen.queryByText('Required')).not.toBeInTheDocument()
      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })

    // Regression: the error paragraph is hidden when disabled, so aria-invalid must not be applied either.
    it('does not mark a disabled checkbox as aria-invalid', () => {
      render(<Checkbox label="Agree" error="Required" disabled />)
      expect(screen.getByRole('checkbox')).not.toHaveAttribute('aria-invalid', 'true')
    })

    // Regression: aria-describedby must not reference the error id when the error node is not rendered.
    it('does not reference a missing error node in aria-describedby when disabled', () => {
      render(<Checkbox label="Agree" error="Required" disabled />)
      const describedBy = screen.getByRole('checkbox').getAttribute('aria-describedby')
      expect(describedBy ?? '').not.toContain('-error')
    })
  })

  describe('controlled checked', () => {
    it('reflects the checked prop', () => {
      render(<Checkbox label="Agree" checked onChange={() => {}} />)
      expect(screen.getByRole('checkbox')).toBeChecked()
    })

    it('updates when the checked prop changes', () => {
      const { rerender } = render(<Checkbox label="Agree" checked={false} onChange={() => {}} />)
      rerender(<Checkbox label="Agree" checked onChange={() => {}} />)
      expect(screen.getByRole('checkbox')).toBeChecked()
      rerender(<Checkbox label="Agree" checked={false} onChange={() => {}} />)
      expect(screen.getByRole('checkbox')).not.toBeChecked()
    })

    it('stays checked when the parent does not update checked on change', async () => {
      const onChange = vi.fn()
      render(<Checkbox label="Agree" checked onChange={onChange} />)
      await userEvent.click(screen.getByText('Agree'))
      expect(onChange).toHaveBeenCalledTimes(1)
      expect(screen.getByRole('checkbox')).toBeChecked()
    })

    it('toggles through a parent that owns the state', async () => {
      const onChange = vi.fn()
      render(<Controlled onChange={onChange} />)
      await userEvent.click(screen.getByText('Agree'))
      expect(screen.getByRole('checkbox')).toBeChecked()
      await userEvent.keyboard(' ')
      expect(screen.getByRole('checkbox')).not.toBeChecked()
      expect(onChange.mock.calls).toEqual([[true], [false]])
    })
  })

  describe('className', () => {
    it('is applied to the root wrapper, not to the input', () => {
      render(<Checkbox label="Agree" className="custom-checkbox" />)
      const input = screen.getByRole('checkbox')
      expect(input.closest('.custom-checkbox')).toBeInTheDocument()
      expect(input).not.toHaveClass('custom-checkbox')
    })
  })
})
