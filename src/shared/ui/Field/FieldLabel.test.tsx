import { render, screen } from '@testing-library/react'
import { createInstance } from 'i18next'
import { I18nextProvider, initReactI18next } from 'react-i18next'
import { describe, expect, it } from 'vitest'
import { commonLocales } from '@/shared/config'
import { FieldLabel } from './FieldLabel'

const i18n = createInstance()
void i18n.use(initReactI18next).init({
  lng: 'en',
  resources: { en: { common: commonLocales.en } },
  interpolation: { escapeValue: false },
})

const renderLabel = (ui: React.ReactElement) => render(<I18nextProvider i18n={i18n}>{ui}</I18nextProvider>)

describe('FieldLabel', () => {
  it('links the label text to the control with htmlFor', () => {
    renderLabel(
      <>
        <FieldLabel htmlFor="name" label="Name" />
        <input id="name" />
      </>,
    )
    expect(screen.getByLabelText('Name')).toBeInTheDocument()
  })

  it('shows the badge and the optional mark next to the label', () => {
    renderLabel(<FieldLabel label="Email" badge="required" optional />)
    expect(screen.getByText('required')).toBeInTheDocument()
    expect(screen.getByText('optional')).toBeInTheDocument()
  })

  it('renders the aside element on the right', () => {
    renderLabel(<FieldLabel label="Password" aside={<a href="/forgot">Forgot?</a>} />)
    expect(screen.getByRole('link', { name: 'Forgot?' })).toHaveAttribute('href', '/forgot')
  })

  it('renders nothing when there is no label, badge or aside', () => {
    const { container } = renderLabel(<FieldLabel />)
    expect(container).toBeEmptyDOMElement()
  })
})
