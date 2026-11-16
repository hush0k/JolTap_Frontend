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
  it('shows the translated level out of 5', () => {
    renderUi(<RankChip level={3} />)
    expect(screen.getByText('LVL 3 / 5')).toBeInTheDocument()
  })

  it('shows the rank label before the level when given', () => {
    renderUi(<RankChip level={4} label="Explorer" />)
    expect(screen.getByText('Explorer')).toBeInTheDocument()
    expect(screen.getByText('LVL 4 / 5')).toBeInTheDocument()
  })

  it('shows no label when none is given', () => {
    const { container } = renderUi(<RankChip level={1} />)
    expect(container).toHaveTextContent(/^LVL 1 \/ 5$/)
  })

  it('hides the decorative level dots from assistive tech', () => {
    const { container } = renderUi(<RankChip level={2} />)
    expect(container.querySelector('[aria-hidden="true"]')).toBeInTheDocument()
    expect(screen.getByText('LVL 2 / 5')).toBeVisible()
  })

  it('is h-8 by default and h-5 with size="sm"', () => {
    const { rerender } = renderUi(<RankChip level={2} data-testid="chip" />)
    expect(screen.getByTestId('chip')).toHaveClass('h-8')
    rerender(<I18nextProvider i18n={i18n}><RankChip level={2} size="sm" data-testid="chip" /></I18nextProvider>)
    expect(screen.getByTestId('chip')).toHaveClass('h-5')
    expect(screen.getByTestId('chip')).not.toHaveClass('h-8')
  })

  it('is h-[18px] with size="xs"', () => {
    renderUi(<RankChip level={2} size="xs" data-testid="chip" />)
    expect(screen.getByTestId('chip')).toHaveClass('h-[18px]')
    expect(screen.getByTestId('chip')).not.toHaveClass('h-8')
  })
})
