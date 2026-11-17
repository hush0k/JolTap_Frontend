import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderWithI18n as renderI18n } from '@/shared/lib/testing'
import { routeLocales } from '../locales'
import { RouteStory } from './RouteStory'

const renderWithI18n = (ui: Parameters<typeof renderI18n>[0]) => renderI18n(ui, { route: routeLocales.en })

// "word " repeated: lets us control the exact length of the text
const textOfLength = (length: number) => {
  const base = 'word '.repeat(Math.ceil(length / 5)).slice(0, length).trimEnd()
  return base.padEnd(length, 'x')
}

// Stub for useIsDesktop: (min-width: 768px) matches when desktop is true
const stubMatchMedia = (desktop: boolean) => {
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => ({
      matches: desktop,
      media: '(min-width: 768px)',
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  )
}

describe('RouteStory', () => {
  beforeEach(() => stubMatchMedia(false))
  afterEach(() => vi.unstubAllGlobals())

  it('shows a short story without the more button', () => {
    renderWithI18n(<RouteStory story="Short story." />)
    expect(screen.getByText('Short story.')).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('keeps a story of exactly the mobile limit (170) whole', () => {
    const story = textOfLength(170)
    renderWithI18n(<RouteStory story={story} />)
    expect(screen.getByText(story)).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('truncates a story one character over the mobile limit', async () => {
    const user = userEvent.setup()
    const story = textOfLength(171)
    renderWithI18n(<RouteStory story={story} />)
    const more = screen.getByRole('button', { name: 'more' })
    expect(more).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByText(story)).not.toBeInTheDocument()
    await user.click(more)
    expect(screen.getByText(/^word/)).toHaveTextContent(story)
  })

  it('uses the 250 character limit on desktop', () => {
    stubMatchMedia(true)
    renderWithI18n(<RouteStory story={textOfLength(250)} />)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('truncates at 251 characters on desktop', () => {
    stubMatchMedia(true)
    renderWithI18n(<RouteStory story={textOfLength(251)} />)
    expect(screen.getByRole('button', { name: 'more' })).toBeInTheDocument()
  })

  it('toggles more and less from the keyboard', async () => {
    const user = userEvent.setup()
    renderWithI18n(<RouteStory story={textOfLength(300)} />)
    await user.tab()
    expect(screen.getByRole('button', { name: 'more' })).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(screen.getByRole('button', { name: 'less' })).toHaveAttribute('aria-expanded', 'true')
    await user.keyboard(' ')
    expect(screen.getByRole('button', { name: 'more' })).toHaveAttribute('aria-expanded', 'false')
  })
})
