import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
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
})
