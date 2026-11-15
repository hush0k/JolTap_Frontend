import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { FieldHint } from './FieldHint'

describe('FieldHint', () => {
  it('announces an error as an alert with its text', () => {
    render(<FieldHint variant="error" message="Введи email" />)
    expect(screen.getByRole('alert')).toHaveTextContent('Введи email')
  })

  it('shows a success message without announcing it as an alert', () => {
    render(<FieldHint variant="success" message="Готово" />)
    expect(screen.getByText('Готово')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('shows nothing and no alert when there is no message', () => {
    render(<FieldHint variant="error" />)
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.queryByText(/./)).not.toBeInTheDocument()
  })

  it('does not render the reserved line when reserve is false', () => {
    const { container } = render(<FieldHint variant="error" reserve={false} />)
    expect(container).toBeEmptyDOMElement()
  })
})
