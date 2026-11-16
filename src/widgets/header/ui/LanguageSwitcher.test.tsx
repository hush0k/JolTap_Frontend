import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createInstance } from 'i18next'
import { I18nextProvider, initReactI18next, useTranslation } from 'react-i18next'
import { describe, expect, it } from 'vitest'
import { commonLocales } from '@/shared/config'
import { headerLocales } from '../locales'
import { LanguageSwitcher } from './LanguageSwitcher'

function Probe() {
  const { t } = useTranslation('header')
  return <p data-testid="probe">{t('header.nav')}</p>
}

const setup = () => {
  const i18n = createInstance()
  void i18n.use(initReactI18next).init({
    lng: 'en',
    defaultNS: 'common',
    resources: {
      ru: { header: headerLocales.ru, common: commonLocales.ru },
      kk: { header: headerLocales.kk, common: commonLocales.kk },
      en: { header: headerLocales.en, common: commonLocales.en },
    },
    interpolation: { escapeValue: false },
  })
  render(
    <I18nextProvider i18n={i18n}>
      <button type="button">outside</button>
      <LanguageSwitcher />
      <Probe />
    </I18nextProvider>,
  )
  return i18n
}

// Its accessible name follows the language, so find it by the listbox popup role
const trigger = () => screen.getAllByRole('button').find((b) => b.getAttribute('aria-haspopup') === 'listbox') as HTMLElement

describe('LanguageSwitcher', () => {
  it('shows the current language code and is collapsed initially', () => {
    setup()
    expect(trigger()).toHaveTextContent('EN')
    expect(trigger()).toHaveAttribute('aria-haspopup', 'listbox')
    expect(trigger()).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('opens the list with the current language selected', async () => {
    setup()
    await userEvent.click(trigger())
    expect(trigger()).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getAllByRole('option')).toHaveLength(3)
    expect(screen.getByRole('option', { name: 'English' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('option', { name: 'Русский' })).toHaveAttribute('aria-selected', 'false')
  })

  it('changes the language on click, closes and updates the texts', async () => {
    const i18n = setup()
    await userEvent.click(trigger())
    await userEvent.click(screen.getByRole('option', { name: 'Русский' }))
    expect(i18n.language).toBe('ru')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    expect(screen.getByTestId('probe')).toHaveTextContent('Основная навигация')
    expect(screen.getByRole('button', { name: 'Язык' })).toHaveTextContent('RU')
  })

  it('closes on Escape and returns focus to the button', async () => {
    setup()
    await userEvent.click(trigger())
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    expect(trigger()).toHaveFocus()
  })

  it('closes on a click outside', async () => {
    setup()
    await userEvent.click(trigger())
    await userEvent.click(screen.getByRole('button', { name: 'outside' }))
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('selects with arrow keys and Enter', async () => {
    const i18n = setup()
    await userEvent.click(trigger())
    // Active option starts on the current language (en, last); go up to kk
    await userEvent.keyboard('{ArrowUp}{Enter}')
    expect(i18n.language).toBe('kk')
    expect(trigger()).toHaveFocus()
  })

  it('opens with ArrowDown from the button', async () => {
    setup()
    trigger().focus()
    await userEvent.keyboard('{ArrowDown}')
    expect(screen.getByRole('listbox')).toBeInTheDocument()
  })

  it('moves focus into the list when opened so arrow keys work at once', async () => {
    setup()
    trigger().focus()
    await userEvent.keyboard('{ArrowDown}')
    expect(screen.getByRole('listbox')).toHaveFocus()
  })

  it('closes when the trigger is clicked again', async () => {
    setup()
    await userEvent.click(trigger())
    await userEvent.click(trigger())
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    expect(trigger()).toHaveAttribute('aria-expanded', 'false')
  })

  it('selects the highlighted option with Space', async () => {
    const i18n = setup()
    await userEvent.click(trigger())
    await userEvent.keyboard('{Home} ')
    expect(i18n.language).toBe('ru')
  })

  it('moves the highlight with Home and End and keeps it inside the list', async () => {
    setup()
    await userEvent.click(trigger())
    const list = screen.getByRole('listbox')
    // Starts on the current language (en, last option)
    expect(list).toHaveAttribute('aria-activedescendant', expect.stringMatching(/-en$/))
    await userEvent.keyboard('{Home}')
    expect(list).toHaveAttribute('aria-activedescendant', expect.stringMatching(/-ru$/))
    await userEvent.keyboard('{ArrowUp}')
    expect(list).toHaveAttribute('aria-activedescendant', expect.stringMatching(/-ru$/))
    await userEvent.keyboard('{End}{ArrowDown}')
    expect(list).toHaveAttribute('aria-activedescendant', expect.stringMatching(/-en$/))
  })

  it('closes with Escape without changing the language', async () => {
    const i18n = setup()
    await userEvent.click(trigger())
    await userEvent.keyboard('{ArrowUp}{Escape}')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    expect(i18n.language).toBe('en')
  })

  it('closes on Tab without selecting anything', async () => {
    const i18n = setup()
    await userEvent.click(trigger())
    await userEvent.keyboard('{ArrowUp}{Tab}')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    expect(i18n.language).toBe('en')
  })

  it('selects an option with the mouse and returns focus to the trigger', async () => {
    const i18n = setup()
    await userEvent.click(trigger())
    await userEvent.click(screen.getByRole('option', { name: 'Қазақша' }))
    expect(i18n.language).toBe('kk')
    expect(trigger()).toHaveFocus()
    expect(trigger()).toHaveTextContent('KK')
  })

  it('marks the active language in the list when opened from another language', async () => {
    const i18n = setup()
    await i18n.changeLanguage('kk')
    await userEvent.click(trigger())
    expect(screen.getByRole('option', { name: 'Қазақша' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('option', { name: 'English' })).toHaveAttribute('aria-selected', 'false')
  })
})
