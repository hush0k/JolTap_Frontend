import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderWithI18n } from '@/shared/lib/testing'
import { headerLocales } from '../locales'
import { ThemeToggle } from './ThemeToggle'

const renderToggle = () => renderWithI18n(<ThemeToggle />, { header: headerLocales.en })

describe('ThemeToggle', () => {
  beforeEach(() => {
    localStorage.setItem('theme', 'light')
    delete document.documentElement.dataset.theme
  })
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('offers the dark theme while the light one is active', () => {
    renderToggle()
    expect(screen.getByRole('button', { name: 'Switch to dark theme' })).toBeInTheDocument()
  })

  it('switches to dark, updates data-theme and remembers the choice', async () => {
    renderToggle()
    await userEvent.click(screen.getByRole('button', { name: 'Switch to dark theme' }))
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(localStorage.getItem('theme')).toBe('dark')
    expect(screen.getByRole('button', { name: 'Switch to light theme' })).toBeInTheDocument()
  })

  it('follows the system dark preference when nothing is saved', () => {
    localStorage.removeItem('theme')
    vi.stubGlobal('matchMedia', (query: string) => ({ matches: query.includes('dark'), media: query }))
    renderToggle()
    expect(screen.getByRole('button', { name: 'Switch to light theme' })).toBeInTheDocument()
    vi.unstubAllGlobals()
  })

  it('switches back to light', async () => {
    localStorage.setItem('theme', 'dark')
    renderToggle()
    await userEvent.click(screen.getByRole('button', { name: 'Switch to light theme' }))
    expect(document.documentElement.dataset.theme).toBe('light')
    expect(localStorage.getItem('theme')).toBe('light')
  })
})
