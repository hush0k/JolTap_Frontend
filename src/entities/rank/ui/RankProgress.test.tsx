import { render, screen } from '@testing-library/react'
import { createInstance } from 'i18next'
import { I18nextProvider, initReactI18next } from 'react-i18next'
import { describe, expect, it } from 'vitest'
import { commonLocales } from '@/shared/config'
import { rankLocales } from '../locales'
import { RankProgress } from './RankProgress'

const createI18n = (lng: 'en' | 'ru' | 'kk') => {
  const i18n = createInstance()
  void i18n.use(initReactI18next).init({
    lng,
    resources: {
      [lng]: { rank: rankLocales[lng], common: commonLocales[lng] },
    },
    interpolation: { escapeValue: false },
  })
  return i18n
}

const i18n = createI18n('en')

const renderUi = (ui: React.ReactElement, instance = i18n) =>
  render(<I18nextProvider i18n={instance}>{ui}</I18nextProvider>)

describe('RankProgress', () => {
  it('shows the rank name, level and progress to the next level', () => {
    renderUi(<RankProgress rank={{ level: 2, code: 'r2', xp: 250, nextLevelXp: 1000 }} />)
    expect(screen.getByText('LVL 2 / 5')).toBeInTheDocument()
    const bar = screen.getByRole('progressbar', { name: /progress/i })
    expect(bar).toHaveAttribute('aria-valuenow', '25')
    expect(bar).toHaveAttribute('aria-valuemin', '0')
    expect(bar).toHaveAttribute('aria-valuemax', '100')
    expect(screen.getByText('750 XP to next level')).toBeInTheDocument()
  })

  it('shows a full bar and max-level text on the top level', () => {
    renderUi(<RankProgress rank={{ level: 5, code: 'r5', xp: 9000, nextLevelXp: null }} />)
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100')
    expect(screen.getByText('Highest level reached')).toBeInTheDocument()
  })

  it('shows level 1 with an empty bar and the full xp needed', () => {
    renderUi(<RankProgress rank={{ level: 1, code: 'r1', xp: 0, nextLevelXp: 500 }} />)
    expect(screen.getByText('LVL 1 / 5')).toBeInTheDocument()
    expect(screen.getByText('Level 1')).toBeInTheDocument()
    const bar = screen.getByRole('progressbar', { name: 'Level 1 progress' })
    expect(bar).toHaveAttribute('aria-valuenow', '0')
    expect(screen.getByText('500 XP to next level')).toBeInTheDocument()
  })

  it('shows level 5 with its name in the accessible progress label', () => {
    renderUi(<RankProgress rank={{ level: 5, code: 'r5', xp: 9000, nextLevelXp: null }} />)
    expect(screen.getByText('LVL 5 / 5')).toBeInTheDocument()
    expect(screen.getByRole('progressbar', { name: 'Level 5 progress' })).toBeInTheDocument()
  })

  it('shows an empty bar when no xp is earned yet', () => {
    renderUi(<RankProgress rank={{ level: 2, code: 'r2', xp: 0, nextLevelXp: 1000 }} />)
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0')
    expect(screen.getByText('1000 XP to next level')).toBeInTheDocument()
  })

  it('shows a full bar and zero xp left when xp reaches the threshold', () => {
    renderUi(<RankProgress rank={{ level: 2, code: 'r2', xp: 1000, nextLevelXp: 1000 }} />)
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100')
    expect(screen.getByText('0 XP to next level')).toBeInTheDocument()
  })

  it('never shows negative xp left when xp is past the threshold', () => {
    renderUi(<RankProgress rank={{ level: 2, code: 'r2', xp: 1200, nextLevelXp: 1000 }} />)
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100')
    expect(screen.getByText('0 XP to next level')).toBeInTheDocument()
  })

  it('rounds the bar value to a whole percent', () => {
    renderUi(<RankProgress rank={{ level: 3, code: 'r3', xp: 2, nextLevelXp: 3 }} />)
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '67')
  })

  it('renders russian labels when the language is ru', () => {
    renderUi(<RankProgress rank={{ level: 2, code: 'r2', xp: 250, nextLevelXp: 1000 }} />, createI18n('ru'))
    expect(screen.getByText('Уровень 2')).toBeInTheDocument()
    expect(screen.getByRole('progressbar', { name: 'Прогресс: Уровень 2' })).toHaveAttribute('aria-valuenow', '25')
    expect(screen.getByText('До следующего уровня 750 XP')).toBeInTheDocument()
  })

  it('renders russian max-level text on the top level', () => {
    renderUi(<RankProgress rank={{ level: 5, code: 'r5', xp: 9000, nextLevelXp: null }} />, createI18n('ru'))
    expect(screen.getByText('Достигнут высший уровень')).toBeInTheDocument()
  })

  it('renders kazakh labels when the language is kk', () => {
    renderUi(<RankProgress rank={{ level: 1, code: 'r1', xp: 0, nextLevelXp: 500 }} />, createI18n('kk'))
    expect(screen.getByText('1-деңгей')).toBeInTheDocument()
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0')
    expect(screen.getByText('Келесі деңгейге дейін 500 XP')).toBeInTheDocument()
  })
})
