import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { Radio, RadioGroup } from './Radio'

const options = (
  <>
    <Radio value="a" label="Alpha" />
    <Radio value="b" label="Beta" />
    <Radio value="c" label="Gamma" />
  </>
)

// Controlled wrapper: the parent owns the value and updates it in response to onChange
function Controlled({ initial = 'a', onChange }: { initial?: string; onChange?: (value: string) => void }) {
  const [value, setValue] = useState(initial)
  return (
    <RadioGroup
      aria-label="Plan"
      value={value}
      onChange={(next) => {
        setValue(next)
        onChange?.(next)
      }}
    >
      {options}
    </RadioGroup>
  )
}

describe('RadioGroup', () => {
  describe('accessible name', () => {
    it('is named by aria-label', () => {
      render(<RadioGroup aria-label="Plan">{options}</RadioGroup>)
      expect(screen.getByRole('radiogroup', { name: 'Plan' })).toBeInTheDocument()
    })

    it('is named by the visible label', () => {
      render(<RadioGroup label="Plan">{options}</RadioGroup>)
      expect(screen.getByRole('radiogroup', { name: 'Plan' })).toBeInTheDocument()
    })

    it('gives each option its visible label as the accessible name', () => {
      render(<RadioGroup aria-label="Plan">{options}</RadioGroup>)
      expect(screen.getByRole('radio', { name: 'Alpha' })).toBeInTheDocument()
      expect(screen.getByRole('radio', { name: 'Beta' })).toBeInTheDocument()
      expect(screen.getByRole('radio', { name: 'Gamma' })).toBeInTheDocument()
    })
  })

  describe('selection by click', () => {
    it('selects the option when its label text is clicked and calls onChange with its value', async () => {
      const onChange = vi.fn()
      render(<RadioGroup aria-label="Plan" onChange={onChange}>{options}</RadioGroup>)
      await userEvent.click(screen.getByText('Beta'))
      expect(screen.getByRole('radio', { name: 'Beta' })).toBeChecked()
      expect(onChange).toHaveBeenCalledTimes(1)
      expect(onChange).toHaveBeenCalledWith('b')
    })

    it('keeps only one option selected at a time', async () => {
      render(<RadioGroup aria-label="Plan">{options}</RadioGroup>)
      await userEvent.click(screen.getByText('Alpha'))
      await userEvent.click(screen.getByText('Gamma'))
      expect(screen.getByRole('radio', { name: 'Alpha' })).not.toBeChecked()
      expect(screen.getByRole('radio', { name: 'Beta' })).not.toBeChecked()
      expect(screen.getByRole('radio', { name: 'Gamma' })).toBeChecked()
      expect(screen.getAllByRole('radio').filter((radio) => (radio as HTMLInputElement).checked)).toHaveLength(1)
    })

    it('calls onChange when a different option is picked', async () => {
      const onChange = vi.fn()
      render(<RadioGroup aria-label="Plan" onChange={onChange}>{options}</RadioGroup>)
      await userEvent.click(screen.getByText('Alpha'))
      await userEvent.click(screen.getByText('Beta'))
      expect(onChange.mock.calls).toEqual([['a'], ['b']])
    })
  })

  describe('uncontrolled', () => {
    it('starts with the defaultValue selected', () => {
      render(<RadioGroup aria-label="Plan" defaultValue="b">{options}</RadioGroup>)
      expect(screen.getByRole('radio', { name: 'Beta' })).toBeChecked()
      expect(screen.getByRole('radio', { name: 'Alpha' })).not.toBeChecked()
    })

    it('changes the selection on click after the defaultValue', async () => {
      render(<RadioGroup aria-label="Plan" defaultValue="b">{options}</RadioGroup>)
      await userEvent.click(screen.getByText('Gamma'))
      expect(screen.getByRole('radio', { name: 'Gamma' })).toBeChecked()
      expect(screen.getByRole('radio', { name: 'Beta' })).not.toBeChecked()
    })

    it('has nothing selected without a defaultValue', () => {
      render(<RadioGroup aria-label="Plan">{options}</RadioGroup>)
      expect(screen.getAllByRole('radio').filter((radio) => (radio as HTMLInputElement).checked)).toHaveLength(0)
    })
  })

  describe('controlled', () => {
    it('reflects the value prop', () => {
      render(<RadioGroup aria-label="Plan" value="c" onChange={() => {}}>{options}</RadioGroup>)
      expect(screen.getByRole('radio', { name: 'Gamma' })).toBeChecked()
    })

    it('does not change the selection on click when the parent does not update value', async () => {
      const onChange = vi.fn()
      render(<RadioGroup aria-label="Plan" value="a" onChange={onChange}>{options}</RadioGroup>)
      await userEvent.click(screen.getByText('Beta'))
      expect(onChange).toHaveBeenCalledWith('b')
      expect(screen.getByRole('radio', { name: 'Alpha' })).toBeChecked()
      expect(screen.getByRole('radio', { name: 'Beta' })).not.toBeChecked()
    })

    it('updates the selection only when the value prop changes', () => {
      const { rerender } = render(
        <RadioGroup aria-label="Plan" value="a" onChange={() => {}}>{options}</RadioGroup>,
      )
      rerender(<RadioGroup aria-label="Plan" value="b" onChange={() => {}}>{options}</RadioGroup>)
      expect(screen.getByRole('radio', { name: 'Beta' })).toBeChecked()
      expect(screen.getByRole('radio', { name: 'Alpha' })).not.toBeChecked()
    })

    it('toggles through a parent that owns the state', async () => {
      const onChange = vi.fn()
      render(<Controlled onChange={onChange} />)
      await userEvent.click(screen.getByText('Gamma'))
      expect(screen.getByRole('radio', { name: 'Gamma' })).toBeChecked()
      expect(onChange).toHaveBeenCalledWith('c')
    })
  })

  describe('keyboard', () => {
    it('moves the selection with ArrowDown and ArrowRight, and back with ArrowUp and ArrowLeft', async () => {
      render(<RadioGroup aria-label="Plan" defaultValue="a">{options}</RadioGroup>)
      await userEvent.tab()
      expect(screen.getByRole('radio', { name: 'Alpha' })).toHaveFocus()

      await userEvent.keyboard('{ArrowDown}')
      expect(screen.getByRole('radio', { name: 'Beta' })).toBeChecked()

      await userEvent.keyboard('{ArrowRight}')
      expect(screen.getByRole('radio', { name: 'Gamma' })).toBeChecked()

      await userEvent.keyboard('{ArrowUp}')
      expect(screen.getByRole('radio', { name: 'Beta' })).toBeChecked()

      await userEvent.keyboard('{ArrowLeft}')
      expect(screen.getByRole('radio', { name: 'Alpha' })).toBeChecked()
    })

    // Note: user-event emulates arrow-key roving for radio groups. Native browser behavior is not verified here.
    it('calls onChange for each arrow-key selection', async () => {
      const onChange = vi.fn()
      render(<RadioGroup aria-label="Plan" defaultValue="a" onChange={onChange}>{options}</RadioGroup>)
      await userEvent.tab()
      await userEvent.keyboard('{ArrowDown}{ArrowDown}')
      expect(onChange.mock.calls).toEqual([['b'], ['c']])
    })
  })

  describe('tab focus', () => {
    it('lands only on the selected option, then leaves the group', async () => {
      render(
        <>
          <RadioGroup aria-label="Plan" defaultValue="b">{options}</RadioGroup>
          <button type="button">After</button>
        </>,
      )
      await userEvent.tab()
      expect(screen.getByRole('radio', { name: 'Beta' })).toHaveFocus()
      expect(screen.getByRole('radio', { name: 'Alpha' })).not.toHaveFocus()
      expect(screen.getByRole('radio', { name: 'Gamma' })).not.toHaveFocus()

      await userEvent.tab()
      expect(screen.getByRole('button', { name: 'After' })).toHaveFocus()
    })

    it('focuses the first option when nothing is selected', async () => {
      render(<RadioGroup aria-label="Plan">{options}</RadioGroup>)
      await userEvent.tab()
      expect(screen.getByRole('radio', { name: 'Alpha' })).toHaveFocus()
    })
  })

  describe('disabled', () => {
    it('disables every option and does not change selection on label click', async () => {
      const onChange = vi.fn()
      render(<RadioGroup aria-label="Plan" disabled onChange={onChange}>{options}</RadioGroup>)
      const radios = screen.getAllByRole('radio')
      radios.forEach((radio) => expect(radio).toBeDisabled())

      await userEvent.click(screen.getByText('Alpha'))
      expect(screen.getByRole('radio', { name: 'Alpha' })).not.toBeChecked()
      expect(onChange).not.toHaveBeenCalled()
    })

    it('cannot be reached with Tab', async () => {
      render(<RadioGroup aria-label="Plan" disabled defaultValue="a">{options}</RadioGroup>)
      await userEvent.tab()
      expect(screen.getByRole('radio', { name: 'Alpha' })).not.toHaveFocus()
    })

    it('disables only the option that has disabled set', async () => {
      const onChange = vi.fn()
      render(
        <RadioGroup aria-label="Plan" onChange={onChange}>
          <Radio value="a" label="Alpha" />
          <Radio value="b" label="Beta" disabled />
        </RadioGroup>,
      )
      expect(screen.getByRole('radio', { name: 'Beta' })).toBeDisabled()

      await userEvent.click(screen.getByText('Beta'))
      expect(screen.getByRole('radio', { name: 'Beta' })).not.toBeChecked()
      expect(onChange).not.toHaveBeenCalled()

      await userEvent.click(screen.getByText('Alpha'))
      expect(screen.getByRole('radio', { name: 'Alpha' })).toBeChecked()
      expect(onChange).toHaveBeenCalledWith('a')
    })
  })

  describe('error', () => {
    it('shows the error with role alert and marks the group as invalid', () => {
      render(<RadioGroup aria-label="Plan" error="Choose a plan">{options}</RadioGroup>)
      expect(screen.getByRole('alert')).toHaveTextContent('Choose a plan')
      expect(screen.getByRole('radiogroup')).toHaveAttribute('aria-invalid', 'true')
    })

    it('exposes the error as the accessible description of the group', () => {
      render(<RadioGroup aria-label="Plan" error="Choose a plan">{options}</RadioGroup>)
      expect(screen.getByRole('radiogroup', { name: 'Plan' })).toHaveAccessibleDescription('Choose a plan')
    })

    it('links the group to the error node through aria-describedby', () => {
      render(<RadioGroup aria-label="Plan" error="Choose a plan">{options}</RadioGroup>)
      const describedBy = screen.getByRole('radiogroup').getAttribute('aria-describedby') ?? ''
      expect(describedBy.split(' ')).toContain(screen.getByRole('alert').id)
    })

    it('keeps the consumer aria-describedby alongside the error id', () => {
      render(
        <>
          <p id="hint">Pick one option</p>
          <RadioGroup aria-label="Plan" error="Choose a plan" aria-describedby="hint">{options}</RadioGroup>
        </>,
      )
      const describedBy = screen.getByRole('radiogroup').getAttribute('aria-describedby') ?? ''
      expect(describedBy.split(' ')).toEqual(
        expect.arrayContaining(['hint', screen.getByRole('alert').id]),
      )
      expect(screen.getByRole('radiogroup')).toHaveAccessibleDescription(/Pick one option/)
      expect(screen.getByRole('radiogroup')).toHaveAccessibleDescription(/Choose a plan/)
    })

    it('does not show the error or aria-invalid when there is no error', () => {
      render(<RadioGroup aria-label="Plan">{options}</RadioGroup>)
      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
      expect(screen.getByRole('radiogroup')).not.toHaveAttribute('aria-invalid', 'true')
    })

    it('still allows selection while showing an error', async () => {
      render(<RadioGroup aria-label="Plan" error="Choose a plan">{options}</RadioGroup>)
      await userEvent.click(screen.getByText('Beta'))
      expect(screen.getByRole('radio', { name: 'Beta' })).toBeChecked()
    })

    it('does not show the error text when disabled', () => {
      render(<RadioGroup aria-label="Plan" error="Choose a plan" disabled>{options}</RadioGroup>)
      expect(screen.queryByText('Choose a plan')).not.toBeInTheDocument()
      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })

    // Regression guard: aria-invalid and aria-describedby must not point at a hidden error node when disabled
    it('does not mark a disabled group as invalid or reference a missing error node', () => {
      render(<RadioGroup aria-label="Plan" error="Choose a plan" disabled>{options}</RadioGroup>)
      const group = screen.getByRole('radiogroup')
      expect(group).not.toHaveAttribute('aria-invalid', 'true')
      expect(group.getAttribute('aria-describedby') ?? '').not.toContain('-error')
    })
  })
})

describe('Radio without a group', () => {
  it('works as a native radio input when clicked by its label', async () => {
    const onChange = vi.fn()
    render(<Radio value="x" label="Only X" name="solo" onChange={onChange} />)
    await userEvent.click(screen.getByText('Only X'))
    const input = screen.getByRole('radio', { name: 'Only X' })
    expect(input).toBeChecked()
    expect(input).toHaveAttribute('name', 'solo')
    expect(input).toHaveAttribute('value', 'x')
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it('reflects the checked prop', () => {
    render(<Radio value="x" label="Only X" checked onChange={() => {}} />)
    expect(screen.getByRole('radio', { name: 'Only X' })).toBeChecked()
  })

  it('takes its accessible name from aria-label when there is no visible label', () => {
    render(<Radio value="x" aria-label="Only X" />)
    expect(screen.getByRole('radio', { name: 'Only X' })).toBeInTheDocument()
  })

  it('does not toggle when disabled', async () => {
    const onChange = vi.fn()
    render(<Radio value="x" label="Only X" disabled onChange={onChange} />)
    await userEvent.click(screen.getByText('Only X'))
    expect(screen.getByRole('radio', { name: 'Only X' })).not.toBeChecked()
    expect(onChange).not.toHaveBeenCalled()
  })
})

describe('Radio dot', () => {
  const dotOf = (name: string) => screen.getByRole('radio', { name }).closest('label')!.querySelector('span > span')!

  it('is shown only through the checked label state', () => {
    render(<RadioGroup aria-label="Plan" defaultValue="a">{options}</RadioGroup>)
    const dot = dotOf('Alpha')
    expect(dot).toHaveClass('hidden', 'group-has-checked:block')
    expect(dot.className).not.toContain('peer-checked')
  })
})

describe('className', () => {
  it('is applied to the root label of Radio', () => {
    render(<Radio value="x" label="Only X" className="custom-radio" />)
    const label = screen.getByRole('radio', { name: 'Only X' }).closest('label')!
    expect(label).toHaveClass('custom-radio')
  })

  it('is applied to the root of RadioGroup', () => {
    render(<RadioGroup aria-label="Plan" className="custom-group">{options}</RadioGroup>)
    expect(screen.getByRole('radiogroup').parentElement).toHaveClass('custom-group')
  })
})

describe('name inside a group', () => {
  it('shares an explicit name across all radios', () => {
    render(<RadioGroup aria-label="Plan" name="plan">{options}</RadioGroup>)
    screen.getAllByRole('radio').forEach((radio) => expect(radio).toHaveAttribute('name', 'plan'))
  })

  it('shares one auto-generated name across all radios', () => {
    render(<RadioGroup aria-label="Plan">{options}</RadioGroup>)
    const names = screen.getAllByRole('radio').map((radio) => radio.getAttribute('name'))
    expect(names[0]).toBeTruthy()
    expect(new Set(names).size).toBe(1)
  })
})
