import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Alert } from './Alert'

describe('Alert', () => {
  it('shows title and text as an alert', () => {
    render(<Alert title="Oops" text="Try again" />)
    expect(screen.getByRole('alert')).toHaveTextContent('Oops')
    expect(screen.getByText('Try again')).toBeInTheDocument()
  })

  it('omits the text when not provided', () => {
    render(<Alert title="Oops" />)
    expect(screen.getByRole('alert')).toHaveTextContent(/^Oops$/)
  })
})
