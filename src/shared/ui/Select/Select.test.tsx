import { useState } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Select } from './Select'

const options = [
  { value: 'a', label: 'Almaty' },
  { value: 'b', label: 'Astana' },
]

describe('Select', () => {
  it('shows the placeholder and lets the user pick an option', async () => {
    render(<Select label="City" options={options} placeholder="Choose" defaultValue="" />)
    const select = screen.getByLabelText('City')
    expect(screen.getByRole('option', { name: 'Choose' })).toBeDisabled()
    await userEvent.selectOptions(select, 'Astana')
    expect(select).toHaveValue('b')
  })

  it('links the label to the select', () => {
    render(<Select label="City" options={options} />)
    expect(screen.getByRole('combobox', { name: 'City' })).toBeInTheDocument()
  })

  it('can be disabled', () => {
    render(<Select label="City" options={options} disabled />)
    expect(screen.getByLabelText('City')).toBeDisabled()
  })

  it('shows an error and marks the field invalid', () => {
    render(<Select label="City" options={options} error="Required" hint="Pick one" />)
    const select = screen.getByLabelText('City')
    expect(select).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByText('Required')).toBeInTheDocument()
    expect(screen.queryByText('Pick one')).not.toBeInTheDocument()
    expect(select).toHaveAccessibleDescription('Required')
  })

  it('describes the field with a hint', () => {
    render(<Select label="City" options={options} hint="Pick one" />)
    const select = screen.getByLabelText('City')
    expect(select).not.toHaveAttribute('aria-invalid', 'true')
    expect(select).toHaveAccessibleDescription('Pick one')
  })

  it('calls onChange in controlled mode', async () => {
    const onChange = vi.fn()
    function Controlled() {
      const [value, setValue] = useState('a')
      return <Select label="City" options={options} value={value} onChange={(e) => { onChange(e.target.value); setValue(e.target.value) }} />
    }
    render(<Controlled />)
    await userEvent.selectOptions(screen.getByLabelText('City'), 'Astana')
    expect(onChange).toHaveBeenCalledWith('b')
    expect(screen.getByLabelText('City')).toHaveValue('b')
  })

  it('uses the muted text only while nothing is selected (defaultValue)', async () => {
    render(<Select label="City" options={options} placeholder="Choose" defaultValue="" />)
    const select = screen.getByLabelText('City')
    expect(select).toHaveClass('text-ink-muted!')
    await userEvent.selectOptions(select, 'Astana')
    expect(select).not.toHaveClass('text-ink-muted!')
  })

  it('points aria-describedby at the hint element', () => {
    render(<Select label="City" options={options} hint="Pick one" />)
    const select = screen.getByLabelText('City')
    const describedBy = select.getAttribute('aria-describedby')
    expect(describedBy).toBeTruthy()
    expect(document.getElementById(describedBy!)).toHaveTextContent('Pick one')
  })

  it('points aria-describedby at the error element, not the hint', () => {
    render(<Select label="City" options={options} error="Required" hint="Pick one" />)
    const select = screen.getByLabelText('City')
    const describedBy = select.getAttribute('aria-describedby')
    expect(describedBy).toBeTruthy()
    expect(document.getElementById(describedBy!)).toHaveTextContent('Required')
    expect(select).not.toHaveAccessibleDescription(expect.stringContaining('Pick one'))
  })

  it('keeps a caller aria-describedby alongside the hint', () => {
    render(<Select label="City" options={options} hint="Pick one" aria-describedby="external" />)
    const ids = screen.getByLabelText('City').getAttribute('aria-describedby')!.split(' ')
    expect(ids).toContain('external')
    expect(ids).toHaveLength(2)
  })

  it('has no aria-describedby when there is neither hint nor error', () => {
    render(<Select label="City" options={options} />)
    expect(screen.getByLabelText('City')).not.toHaveAttribute('aria-describedby')
  })

  it('can be reached with Tab', async () => {
    const user = userEvent.setup()
    render(<Select label="City" options={options} defaultValue="a" />)
    await user.tab()
    expect(screen.getByLabelText('City')).toHaveFocus()
  })

  it('does not change the value when disabled', async () => {
    render(<Select label="City" options={options} defaultValue="a" disabled />)
    const select = screen.getByLabelText('City')
    await userEvent.selectOptions(select, 'Astana')
    expect(select).toHaveValue('a')
  })

  it('does not call onChange when disabled', async () => {
    const onChange = vi.fn()
    render(<Select label="City" options={options} value="a" onChange={onChange} disabled />)
    await userEvent.selectOptions(screen.getByLabelText('City'), 'Astana')
    expect(onChange).not.toHaveBeenCalled()
    expect(screen.getByLabelText('City')).toHaveValue('a')
  })

  it('shows the placeholder when controlled with an empty value', () => {
    render(<Select label="City" options={options} placeholder="Choose" value="" onChange={() => {}} />)
    const select = screen.getByLabelText('City')
    expect(select).toHaveValue('')
    expect(select).toHaveClass('text-ink-muted!')
  })

  it('shows the placeholder muted when uncontrolled without defaultValue', () => {
    render(<Select label="City" options={options} placeholder="Choose" />)
    const select = screen.getByLabelText('City')
    // Nothing is chosen yet, so the displayed option must be the placeholder
    expect(select).toHaveValue('')
    expect(select).toHaveClass('text-ink-muted!')
  })
})
