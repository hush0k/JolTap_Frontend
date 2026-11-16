import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createInstance } from 'i18next'
import { I18nextProvider, initReactI18next } from 'react-i18next'
import { describe, expect, it } from 'vitest'
import { commonLocales } from '@/shared/config'
import { AvatarGroup } from './AvatarGroup'

const i18n = createInstance()
void i18n.use(initReactI18next).init({
  lng: 'en',
  resources: { en: { common: commonLocales.en } },
  interpolation: { escapeValue: false },
})

const renderUi = (ui: React.ReactElement) => render(<I18nextProvider i18n={i18n}>{ui}</I18nextProvider>)

const people = [
  { alt: 'Anna Petrova' },
  { alt: 'Bolat Seitov' },
  { alt: 'Chloe Kim' },
  { alt: 'Dana Abay' },
  { alt: 'Erlan Nur' },
  { alt: 'Farida Ali' },
]

const names = () => screen.queryAllByRole('img').map((el) => el.getAttribute('aria-label'))

describe('AvatarGroup', () => {
  it('shows up to max avatars and a +N button for the rest', () => {
    renderUi(<AvatarGroup avatars={people} max={4} />)
    expect(names()).toEqual(['Anna Petrova', 'Bolat Seitov', 'Chloe Kim', 'Dana Abay'])
    expect(screen.getByRole('button', { name: '2 more' })).toBeInTheDocument()
  })

  it('keeps the visible +N text on the button', () => {
    renderUi(<AvatarGroup avatars={people} max={4} />)
    expect(screen.getByRole('button', { name: '2 more' })).toHaveTextContent('+2')
  })

  it('starts collapsed with aria-expanded false', () => {
    renderUi(<AvatarGroup avatars={people} />)
    expect(screen.getByRole('button', { name: '2 more' })).toHaveAttribute('aria-expanded', 'false')
  })

  it('expands to show everyone and switches the button to collapse', async () => {
    const user = userEvent.setup()
    renderUi(<AvatarGroup avatars={people} max={4} />)
    await user.click(screen.getByRole('button', { name: '2 more' }))
    expect(names()).toHaveLength(6)
    const collapse = screen.getByRole('button', { name: 'Collapse' })
    expect(collapse).toHaveAttribute('aria-expanded', 'true')
  })

  it('collapses back to max avatars on a second click', async () => {
    const user = userEvent.setup()
    renderUi(<AvatarGroup avatars={people} max={4} />)
    await user.click(screen.getByRole('button', { name: '2 more' }))
    await user.click(screen.getByRole('button', { name: 'Collapse' }))
    expect(names()).toHaveLength(4)
    expect(screen.getByRole('button', { name: '2 more' })).toHaveAttribute('aria-expanded', 'false')
  })

  it('shows no +N button when everyone fits', () => {
    renderUi(<AvatarGroup avatars={people.slice(0, 3)} max={4} />)
    expect(names()).toHaveLength(3)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('renders nothing for an empty list', () => {
    renderUi(<AvatarGroup avatars={[]} />)
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})
