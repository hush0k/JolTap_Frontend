import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createInstance } from 'i18next'
import { I18nextProvider, initReactI18next } from 'react-i18next'
import { describe, expect, it, vi } from 'vitest'
import { commonLocales } from '@/shared/config'
import { SectionHeader } from './SectionHeader'

const i18n = createInstance()
void i18n.use(initReactI18next).init({
  lng: 'en',
  resources: { en: { common: commonLocales.en } },
  interpolation: { escapeValue: false },
})

const renderUi = (ui: React.ReactElement) => render(<I18nextProvider i18n={i18n}>{ui}</I18nextProvider>)

describe('SectionHeader', () => {
  it('shows the title as a heading', () => {
    renderUi(<SectionHeader title="Popular places" />)
    expect(screen.getByRole('heading', { level: 2, name: 'Popular places' })).toBeInTheDocument()
  })

  it('shows the subtitle under the title when given', () => {
    renderUi(<SectionHeader title="Popular places" subtitle="Picked by travellers this week" />)
    expect(screen.getByText('Picked by travellers this week')).toBeInTheDocument()
  })

  it('renders no subtitle text when none is given', () => {
    const { container } = renderUi(<SectionHeader title="Popular places" />)
    expect(container.querySelector('p')).not.toBeInTheDocument()
  })

  it('shows a See all button that calls onAll', async () => {
    const onAll = vi.fn()
    renderUi(<SectionHeader title="Popular places" onAll={onAll} />)
    const button = screen.getByRole('button', { name: 'See all: Popular places' })
    expect(button).toHaveTextContent('See all')
    await userEvent.click(button)
    expect(onAll).toHaveBeenCalledTimes(1)
  })

  it('shows a See all link to href when href is given', () => {
    renderUi(<SectionHeader title="Popular places" href="/places" />)
    const link = screen.getByRole('link', { name: 'See all: Popular places' })
    expect(link).toHaveAttribute('href', '/places')
    expect(link).toHaveTextContent('See all')
  })

  it('shows no See all action without onAll or href', () => {
    renderUi(<SectionHeader title="Popular places" />)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })

  it('replaces the See all action with a custom action', () => {
    const onAll = vi.fn()
    renderUi(<SectionHeader title="Popular places" onAll={onAll} action={<button type="button">Edit</button>} />)
    expect(screen.getByRole('button', { name: 'Edit' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'See all: Popular places' })).not.toBeInTheDocument()
  })
})
