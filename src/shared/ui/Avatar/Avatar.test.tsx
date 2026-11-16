import { fireEvent, render, screen } from '@testing-library/react'
import { createInstance } from 'i18next'
import { I18nextProvider, initReactI18next } from 'react-i18next'
import { describe, expect, it } from 'vitest'
import { commonLocales } from '@/shared/config'
import { Avatar } from './Avatar'

const i18n = createInstance()
void i18n.use(initReactI18next).init({
  lng: 'en',
  resources: { en: { common: commonLocales.en } },
  interpolation: { escapeValue: false },
})

const renderUi = (ui: React.ReactElement) => render(<I18nextProvider i18n={i18n}>{ui}</I18nextProvider>)

describe('Avatar', () => {
  it('is announced as an image named after the person', () => {
    renderUi(<Avatar alt="Anna Petrova" />)
    expect(screen.getByRole('img', { name: 'Anna Petrova' })).toBeInTheDocument()
  })

  it('shows initials from the first two words when there is no photo', () => {
    renderUi(<Avatar alt="anna maria petrova" />)
    expect(screen.getByText('AM')).toBeInTheDocument()
  })

  it('shows a single initial for a one-word name', () => {
    renderUi(<Avatar alt="Anna" />)
    expect(screen.getByText('A')).toBeInTheDocument()
  })

  it('renders the photo when src is given', () => {
    const { container } = renderUi(<Avatar alt="Anna Petrova" src="/photos/anna.jpg" />)
    expect(container.querySelector('img')).toHaveAttribute('src', '/photos/anna.jpg')
    expect(screen.queryByText('AP')).not.toBeInTheDocument()
  })

  it('falls back to initials when the photo fails to load', () => {
    const { container } = renderUi(<Avatar alt="Anna Petrova" src="/broken.jpg" />)
    fireEvent.error(container.querySelector('img')!)
    expect(container.querySelector('img')).not.toBeInTheDocument()
    expect(screen.getByText('AP')).toBeInTheDocument()
  })

  it('adds online status to the accessible name', () => {
    renderUi(<Avatar alt="Anna Petrova" status="online" />)
    expect(screen.getByRole('img', { name: 'Anna Petrova, online' })).toBeInTheDocument()
  })

  it('adds offline status to the accessible name', () => {
    renderUi(<Avatar alt="Anna Petrova" status="offline" />)
    expect(screen.getByRole('img', { name: 'Anna Petrova, offline' })).toBeInTheDocument()
  })
})
