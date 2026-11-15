import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createInstance } from 'i18next'
import type { ReactElement } from 'react'
import { useState } from 'react'
import { I18nextProvider, initReactI18next } from 'react-i18next'
import { describe, expect, it, vi } from 'vitest'
import { commonLocales } from '@/shared/config'
import { Textarea } from './Textarea'

const i18n = createInstance()
void i18n.use(initReactI18next).init({
  lng: 'en',
  resources: { en: { common: commonLocales.en } },
  interpolation: { escapeValue: false },
})

const renderUi = (ui: ReactElement) => render(<I18nextProvider i18n={i18n}>{ui}</I18nextProvider>)

// Управляемое поле для тестов ввода
function Controlled({ initial = '' }: { initial?: string }) {
  const [value, setValue] = useState(initial)
  return (
    <Textarea
      label="Bio"
      value={value}
      onChange={(e) => setValue(e.target.value)}
    />
  )
}

describe('Textarea', () => {
  it('links the label to the field', async () => {
    renderUi(<Textarea label="Bio" />)
    await userEvent.type(screen.getByLabelText('Bio'), 'Hello')
    expect(screen.getByLabelText('Bio')).toHaveValue('Hello')
  })

  it('updates the counter as the user types', async () => {
    renderUi(<Textarea label="Bio" />)
    expect(screen.getByText('0 / 1000')).toBeInTheDocument()
    await userEvent.type(screen.getByLabelText('Bio'), 'Hello')
    expect(screen.getByText('5 / 1000')).toBeInTheDocument()
  })

  it('limits the length to 1000 by default', () => {
    renderUi(<Textarea label="Bio" />)
    expect(screen.getByLabelText('Bio')).toHaveAttribute('maxlength', '1000')
  })

  it('uses a custom maxLength in the attribute and in the counter', async () => {
    renderUi(<Textarea label="Bio" maxLength={20} />)
    const field = screen.getByLabelText('Bio')
    expect(field).toHaveAttribute('maxlength', '20')
    expect(screen.getByText('0 / 20')).toBeInTheDocument()
    await userEvent.type(field, 'Hello')
    expect(screen.getByText('5 / 20')).toBeInTheDocument()
  })

  it('does not let the user type past a custom maxLength', async () => {
    renderUi(<Textarea label="Bio" maxLength={3} />)
    const field = screen.getByLabelText('Bio')
    await userEvent.type(field, 'Hello')
    expect(field).toHaveValue('Hel')
    expect(screen.getByText('3 / 3')).toBeInTheDocument()
  })

  it('shows the optional text in the bottom row, not next to the label', () => {
    renderUi(<Textarea label="Bio" optional />)
    expect(screen.getByText('Optional')).toBeInTheDocument()
    expect(screen.queryByText('optional')).not.toBeInTheDocument()
  })

  it('prefers a hint over the optional text', () => {
    renderUi(<Textarea label="Bio" optional hint="Tell us" />)
    expect(screen.getByText('Tell us')).toBeInTheDocument()
    expect(screen.queryByText('Optional')).not.toBeInTheDocument()
  })

  it('prefers an error over the optional text', () => {
    renderUi(<Textarea label="Bio" optional error="Required" />)
    expect(screen.getByRole('alert')).toHaveTextContent('Required')
    expect(screen.queryByText('Optional')).not.toBeInTheDocument()
  })

  it('shows the real length for a controlled value longer than maxLength', () => {
    renderUi(<Textarea label="Bio" value={'a'.repeat(1200)} onChange={() => {}} />)
    expect(screen.getByText('1200 / 1000')).toBeInTheDocument()
  })

  it('links the hint to the field through aria-describedby', () => {
    renderUi(<Textarea label="Bio" hint="Tell us about yourself" />)
    expect(screen.getByLabelText('Bio')).toHaveAccessibleDescription('Tell us about yourself')
  })

  it('marks the field invalid and announces the error', () => {
    renderUi(<Textarea label="Bio" error="Required" />)
    const field = screen.getByLabelText('Bio')
    expect(field).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByRole('alert')).toHaveTextContent('Required')
    expect(field).toHaveAccessibleDescription('Required')
  })

  it('shows the success message linked to the field without an alert', () => {
    renderUi(<Textarea label="Bio" success="Looks good" />)
    expect(screen.getByText('Looks good')).toBeInTheDocument()
    expect(screen.getByLabelText('Bio')).toHaveAccessibleDescription('Looks good')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('does not accept input when disabled', async () => {
    renderUi(<Textarea label="Bio" disabled />)
    const field = screen.getByLabelText('Bio')
    await userEvent.type(field, 'abc')
    expect(field).toBeDisabled()
    expect(field).toHaveValue('')
    expect(screen.getByText('0 / 1000')).toBeInTheDocument()
  })

  it('shows the counter for a controlled value and follows value changes', () => {
    const { rerender } = renderUi(<Textarea label="Bio" value="abc" onChange={() => {}} />)
    expect(screen.getByText('3 / 1000')).toBeInTheDocument()
    rerender(
      <I18nextProvider i18n={i18n}>
        <Textarea label="Bio" value="hello world" onChange={() => {}} />
      </I18nextProvider>,
    )
    expect(screen.getByText('11 / 1000')).toBeInTheDocument()
    expect(screen.getByLabelText('Bio')).toHaveValue('hello world')
  })

  it('keeps the counter in sync when a controlled parent updates the value', async () => {
    renderUi(<Controlled initial="ab" />)
    expect(screen.getByText('2 / 1000')).toBeInTheDocument()
    await userEvent.type(screen.getByLabelText('Bio'), 'cd')
    expect(screen.getByText('4 / 1000')).toBeInTheDocument()
  })

  it('keeps a custom aria-describedby together with the hint', () => {
    renderUi(
      <>
        <span id="external">External note</span>
        <Textarea label="Bio" hint="Hint text" aria-describedby="external" />
      </>,
    )
    const field = screen.getByLabelText('Bio')
    expect(field).toHaveAccessibleDescription(/External note/)
    expect(field).toHaveAccessibleDescription(/Hint text/)
  })

  it('keeps a custom aria-describedby when there is no hint', () => {
    renderUi(
      <>
        <span id="external">External note</span>
        <Textarea label="Bio" aria-describedby="external" />
      </>,
    )
    expect(screen.getByLabelText('Bio')).toHaveAccessibleDescription('External note')
  })

  it('hides the counter when showCounter is false', () => {
    renderUi(<Textarea label="Bio" showCounter={false} />)
    expect(screen.queryByText(/\/ 1000/)).not.toBeInTheDocument()
  })

  it('calls onChange with the typed value', async () => {
    const onChange = vi.fn()
    renderUi(<Textarea label="Bio" onChange={onChange} />)
    await userEvent.type(screen.getByLabelText('Bio'), 'a')
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange.mock.calls[0][0].target.value).toBe('a')
  })

  it('does not show the optional text when optional is not set', () => {
    renderUi(<Textarea label="Bio" />)
    expect(screen.queryByText('Optional')).not.toBeInTheDocument()
  })

  it('renders labelAside on the right of the label and keeps it accessible', () => {
    renderUi(<Textarea label="Bio" labelAside={<a href="/help">Help</a>} />)
    expect(screen.getByRole('link', { name: 'Help' })).toHaveAttribute('href', '/help')
    expect(screen.getByLabelText('Bio')).toBeInTheDocument()
  })

  it('applies a custom className to the textarea element', () => {
    renderUi(<Textarea label="Bio" className="custom-bio" />)
    expect(screen.getByLabelText('Bio')).toHaveClass('custom-bio')
  })

  it('hides the counter but keeps the optional text when showCounter is false', () => {
    renderUi(<Textarea label="Bio" optional showCounter={false} />)
    expect(screen.getByText('Optional')).toBeInTheDocument()
    expect(screen.queryByText(/\/ 1000/)).not.toBeInTheDocument()
  })
})

describe('Textarea locale keys', () => {
  const languages = ['ru', 'kk', 'en'] as const

  it.each(languages)('has field.optionalCapital and field.counter in %s', (lng) => {
    const field = commonLocales[lng].field as Record<string, string>
    expect(field.optionalCapital).toEqual(expect.any(String))
    expect(field.optionalCapital.length).toBeGreaterThan(0)
    expect(field.counter).toContain('{{count}}')
    expect(field.counter).toContain('{{max}}')
  })

  it.each(languages)('renders the optional text and counter in %s', (lng) => {
    const localeInstance = createInstance()
    void localeInstance.use(initReactI18next).init({
      lng,
      resources: { [lng]: { common: commonLocales[lng] } },
      interpolation: { escapeValue: false },
    })
    render(
      <I18nextProvider i18n={localeInstance}>
        <Textarea label="Bio" optional value="abc" onChange={() => {}} />
      </I18nextProvider>,
    )
    const expectedOptional = commonLocales[lng].field.optionalCapital
    expect(screen.getByText(expectedOptional)).toBeInTheDocument()
    expect(screen.getByText('3 / 1000')).toBeInTheDocument()
  })
})
