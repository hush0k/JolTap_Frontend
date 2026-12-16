import { render, screen } from '@testing-library/react'
import { createInstance } from 'i18next'
import { I18nextProvider, initReactI18next } from 'react-i18next'
import { describe, expect, it } from 'vitest'
import { commonLocales } from '@/shared/config'
import { RankChip } from './RankChip'

const i18n = createInstance()
void i18n.use(initReactI18next).init({
  lng: 'en',
  resources: { en: { common: commonLocales.en } },
  interpolation: { escapeValue: false },
})

const renderUi = (ui: React.ReactElement) => render(<I18nextProvider i18n={i18n}>{ui}</I18nextProvider>)

describe('RankChip', () => {
  it('shows only the rank label', () => {
    const { container } = renderUi(<RankChip level={4} label="Explorer" />)
    expect(container).toHaveTextContent(/^Explorer$/)
    expect(container).not.toHaveTextContent(/LVL/)
  })

  it('shows the rank emblem, except in the amber variant', () => {
    const { container, rerender } = renderUi(<RankChip level={2} label="Explorer" />)
    expect(container.querySelector('svg[aria-hidden="true"]')).toBeInTheDocument()
    rerender(<I18nextProvider i18n={i18n}><RankChip level={2} label="Explorer" amber /></I18nextProvider>)
    expect(container.querySelector('svg')).not.toBeInTheDocument()
  })

  it('is h-8 by default and h-5 with size="sm"', () => {
    const { rerender } = renderUi(<RankChip level={2} data-testid="chip" />)
    expect(screen.getByTestId('chip')).toHaveClass('h-8')
    rerender(<I18nextProvider i18n={i18n}><RankChip level={2} size="sm" data-testid="chip" /></I18nextProvider>)
    expect(screen.getByTestId('chip')).toHaveClass('h-5')
    expect(screen.getByTestId('chip')).not.toHaveClass('h-8')
  })

  it('is h-4.5 with size="xs"', () => {
    renderUi(<RankChip level={2} size="xs" data-testid="chip" />)
    expect(screen.getByTestId('chip')).toHaveClass('h-4.5')
    expect(screen.getByTestId('chip')).not.toHaveClass('h-8')
  })
})
