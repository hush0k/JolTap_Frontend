import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createInstance } from 'i18next'
import { useState } from 'react'
import { I18nextProvider, initReactI18next } from 'react-i18next'
import { Mail } from 'lucide-react'
import { describe, expect, it, vi } from 'vitest'
import { commonLocales } from '@/shared/config'
import { Input } from './Input'

const i18n = createInstance()
void i18n.use(initReactI18next).init({
  lng: 'en',
  resources: { en: { common: commonLocales.en } },
  interpolation: { escapeValue: false },
})

const renderUi = (ui: React.ReactElement) => render(<I18nextProvider i18n={i18n}>{ui}</I18nextProvider>)

// Управляемое поле для тестов очистки
function Controlled({ initial = '', onClear }: { initial?: string; onClear?: () => void }) {
  const [value, setValue] = useState(initial)
  return (
    <Input
      label="Email"
      clearable
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onClear={() => {
        onClear?.()
        setValue('')
      }}
    />
  )
}

describe('Input', () => {
  it('links the label to the field', async () => {
    renderUi(<Input label="Email" />)
    await userEvent.type(screen.getByLabelText('Email'), 'a@b.c')
    expect(screen.getByLabelText('Email')).toHaveValue('a@b.c')
  })

  it('shows an error alert and marks the field invalid', () => {
    renderUi(<Input label="Email" error="Required" />)
    expect(screen.getByRole('alert')).toHaveTextContent('Required')
    const field = screen.getByLabelText('Email')
    expect(field).toBeInvalid()
    expect(field).toHaveAccessibleDescription('Required')
  })

  it('does not mark the field invalid or alert when only a hint is given', () => {
    renderUi(<Input label="Email" hint="We never share it" />)
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.getByLabelText('Email')).not.toHaveAttribute('aria-invalid', 'true')
  })

  it('shows the optional mark', () => {
    renderUi(<Input label="Email" optional />)
    expect(screen.getByText('optional')).toBeInTheDocument()
  })

  it('shows hint and success messages linked to the field', () => {
    const { rerender } = renderUi(<Input label="Email" hint="We never share it" />)
    expect(screen.getByLabelText('Email')).toHaveAccessibleDescription('We never share it')
    rerender(<I18nextProvider i18n={i18n}><Input label="Email" success="Looks good" /></I18nextProvider>)
    expect(screen.getByText('Looks good')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('shows the prefix text inside the field', () => {
    renderUi(<Input label="Nick" prefix="@" />)
    expect(screen.getByText('@')).toBeInTheDocument()
  })

  it('treats startAdornment as an alias of prefix', () => {
    renderUi(<Input label="Nick" startAdornment="@" />)
    expect(screen.getByText('@')).toBeInTheDocument()
  })

  it('shows a start icon next to the field when given', () => {
    const { container } = renderUi(<Input label="Mail" startIcon={Mail} />)
    expect(container.querySelector('svg')).toBeInTheDocument()
  })

  it('renders the end adornment as a control', async () => {
    const onClick = vi.fn()
    renderUi(<Input label="Date" endAdornment={<button type="button" onClick={onClick}>Open</button>} />)
    await userEvent.click(screen.getByRole('button', { name: 'Open' }))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('does not accept input when disabled', async () => {
    renderUi(<Input label="Email" disabled />)
    const field = screen.getByLabelText('Email')
    await userEvent.type(field, 'abc')
    expect(field).toBeDisabled()
    expect(field).toHaveValue('')
  })

  it('keeps a custom aria-describedby together with the hint', () => {
    renderUi(
      <>
        <span id="external">External note</span>
        <Input label="Email" hint="Hint text" aria-describedby="external" />
      </>,
    )
    const description = screen.getByLabelText('Email')
    expect(description).toHaveAccessibleDescription(/External note/)
    expect(description).toHaveAccessibleDescription(/Hint text/)
  })

  describe('clear button', () => {
    it('is shown only when the field has a value', () => {
      renderUi(<Controlled />)
      expect(screen.queryByRole('button', { name: 'Clear' })).not.toBeInTheDocument()
    })

    it('is shown when the field is filled', () => {
      renderUi(<Controlled initial="abc" />)
      expect(screen.getByRole('button', { name: 'Clear' })).toBeInTheDocument()
    })

    it('is not shown when the field is disabled', () => {
      renderUi(<Input label="Email" clearable disabled value="abc" onChange={() => {}} onClear={() => {}} />)
      expect(screen.queryByRole('button', { name: 'Clear' })).not.toBeInTheDocument()
    })

    it('is not shown when clearable is not set', () => {
      renderUi(<Input label="Email" value="abc" onChange={() => {}} />)
      expect(screen.queryByRole('button', { name: 'Clear' })).not.toBeInTheDocument()
    })

    it('clear calls onClear, empties the field and returns focus to it', async () => {
      const onClear = vi.fn()
      renderUi(<Controlled initial="abc" onClear={onClear} />)
      await userEvent.click(screen.getByRole('button', { name: 'Clear' }))
      expect(onClear).toHaveBeenCalledTimes(1)
      expect(screen.getByLabelText('Email')).toHaveValue('')
      expect(screen.getByLabelText('Email')).toHaveFocus()
      expect(screen.queryByRole('button', { name: 'Clear' })).not.toBeInTheDocument()
    })
  })
})
