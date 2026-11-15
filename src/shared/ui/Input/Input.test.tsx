import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { Input } from './Input'
import { PasswordInput } from './PasswordInput'

describe('Input', () => {
  it('links the label to the field', async () => {
    render(<Input label="Email" />)
    await userEvent.type(screen.getByLabelText('Email'), 'a@b.c')
    expect(screen.getByLabelText('Email')).toHaveValue('a@b.c')
  })

  it('shows an error and marks the field invalid', () => {
    render(<Input label="Email" error="Required" />)
    expect(screen.getByRole('alert')).toHaveTextContent('Required')
    expect(screen.getByLabelText('Email')).toBeInvalid()
  })
})

describe('PasswordInput', () => {
  const setup = () =>
    render(
      <MemoryRouter>
        <PasswordInput label="Password" forgottenPasswordText="Forgot?" forgottenPasswordLink="/forgot" />
      </MemoryRouter>,
    )

  it('hides the password and reveals it on toggle', async () => {
    setup()
    const field = document.querySelector('input') as HTMLInputElement
    expect(field).toHaveAttribute('type', 'password')
    await userEvent.click(screen.getByRole('button', { name: 'Password' }))
    expect(field).toHaveAttribute('type', 'text')
  })

  it('renders the forgot password link', () => {
    setup()
    expect(screen.getByRole('link', { name: 'Forgot?' })).toHaveAttribute('href', '/forgot')
  })
})
