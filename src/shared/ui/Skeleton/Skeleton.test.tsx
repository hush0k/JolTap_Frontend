import { render, screen } from '@testing-library/react'
import { createInstance } from 'i18next'
import { I18nextProvider, initReactI18next } from 'react-i18next'
import { describe, expect, it } from 'vitest'
import { commonLocales } from '@/shared/config'
import { Skeleton, SkeletonGroup } from './Skeleton'

const i18n = createInstance()
void i18n.use(initReactI18next).init({
  lng: 'en',
  resources: { en: { common: commonLocales.en } },
  interpolation: { escapeValue: false },
})

const renderUi = (ui: React.ReactElement) => render(<I18nextProvider i18n={i18n}>{ui}</I18nextProvider>)

describe('Skeleton', () => {
  it('is decorative and hidden from assistive tech', () => {
    const { container } = render(<Skeleton />)
    expect(container.firstChild).toHaveAttribute('aria-hidden', 'true')
    expect(container.textContent).toBe('')
  })

  it('applies the given size classes', () => {
    const { container } = render(<Skeleton className="h-4 w-32" />)
    expect(container.firstChild).toHaveClass('h-4', 'w-32')
  })
})

describe('SkeletonGroup', () => {
  it('is announced as a loading status', () => {
    renderUi(<SkeletonGroup><Skeleton /></SkeletonGroup>)
    expect(screen.getByRole('status')).toHaveTextContent('Loading')
  })

  it('marks the group as busy', () => {
    renderUi(<SkeletonGroup><Skeleton /></SkeletonGroup>)
    expect(screen.getByRole('status')).toHaveAttribute('aria-busy', 'true')
  })

  it('renders its skeleton blocks inside the group', () => {
    renderUi(
      <SkeletonGroup>
        <Skeleton className="h-4 w-full" />
        <Skeleton variant="circle" className="size-10" />
      </SkeletonGroup>,
    )
    expect(screen.getByRole('status').querySelectorAll('[aria-hidden="true"]')).toHaveLength(2)
  })
})
