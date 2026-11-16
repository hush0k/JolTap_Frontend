import { render, screen } from '@testing-library/react'
import { createInstance } from 'i18next'
import { I18nextProvider, initReactI18next } from 'react-i18next'
import { describe, expect, it } from 'vitest'
import { commonLocales } from '@/shared/config'
import { UserCardSkeleton } from './UserCardSkeleton'

const i18n = createInstance()
void i18n.use(initReactI18next).init({
  lng: 'en',
  resources: { en: { common: commonLocales.en } },
  interpolation: { escapeValue: false },
})

const renderUi = (ui: React.ReactElement) => render(<I18nextProvider i18n={i18n}>{ui}</I18nextProvider>)

describe('UserCardSkeleton', () => {
  it('is announced as a loading status in the compact variant', () => {
    renderUi(<UserCardSkeleton variant="compact" />)
    expect(screen.getByRole('status')).toHaveTextContent('Loading')
  })

  it('is announced as a loading status in the full variant', () => {
    renderUi(<UserCardSkeleton variant="full" />)
    expect(screen.getByRole('status')).toHaveTextContent('Loading')
  })

  it('is announced as busy while loading by default', () => {
    renderUi(<UserCardSkeleton />)
    expect(screen.getByRole('status')).toHaveAttribute('aria-busy', 'true')
    expect(screen.getByRole('status')).toHaveTextContent('Loading')
  })

  it('keeps its placeholder blocks hidden from assistive tech', () => {
    renderUi(<UserCardSkeleton variant="full" />)
    const status = screen.getByRole('status')
    expect(status.querySelectorAll('[aria-hidden="true"]').length).toBeGreaterThan(0)
    expect(status.textContent).toBe('Loading')
  })
})
