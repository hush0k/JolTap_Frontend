import { useState } from 'react'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderWithI18n } from '@/shared/lib/testing'
import { routeLocales } from '../locales'
import { RouteRating } from './RouteRating'

function Stateful({ initial }: { initial: number | null }) {
  const [value, setValue] = useState<number | null>(initial)
  return <RouteRating value={value} onChange={setValue} />
}

const render = (initial: number | null) => renderWithI18n(<Stateful initial={initial} />, { route: routeLocales.en })

const star = (value: number) => screen.getByRole('radio', { name: `${value} of 5` })

describe('RouteRating', () => {
  it('starts empty with a prompt and only the first star in the tab order', () => {
    render(null)
    expect(screen.getByText('Tap a star to rate')).toHaveAttribute('aria-live', 'polite')
    for (let v = 1; v <= 5; v++) expect(star(v)).toHaveAttribute('aria-checked', 'false')
    expect(star(1)).toHaveAttribute('tabindex', '0')
    expect(star(2)).toHaveAttribute('tabindex', '-1')
  })

  it('shows the given rating and keeps only the checked star in the tab order', () => {
    render(3)
    expect(star(3)).toBeChecked()
    expect(screen.getByText('Thank you! Your rating: 3 of 5')).toBeInTheDocument()
    expect(star(3)).toHaveAttribute('tabindex', '0')
    expect(star(1)).toHaveAttribute('tabindex', '-1')
  })

  it('moves to the next star with ArrowRight from an empty rating and moves focus with it', async () => {
    const user = userEvent.setup()
    render(null)
    star(1).focus()
    await user.keyboard('{ArrowRight}')
    expect(star(2)).toBeChecked()
    expect(star(2)).toHaveFocus()
    expect(screen.getByText('Thank you! Your rating: 2 of 5')).toBeInTheDocument()
  })

  it('steps down with ArrowLeft and does not go below 1', async () => {
    const user = userEvent.setup()
    render(2)
    star(2).focus()
    await user.keyboard('{ArrowLeft}')
    expect(star(1)).toBeChecked()
    expect(star(1)).toHaveFocus()
    await user.keyboard('{ArrowLeft}')
    expect(star(1)).toBeChecked()
  })

  it('does not go above 5 with ArrowRight', async () => {
    const user = userEvent.setup()
    render(5)
    star(5).focus()
    await user.keyboard('{ArrowRight}')
    expect(star(5)).toBeChecked()
    expect(screen.getByText('Thank you! Your rating: 5 of 5')).toBeInTheDocument()
  })

  it('treats ArrowUp and ArrowDown like the horizontal arrows', async () => {
    const user = userEvent.setup()
    render(3)
    star(3).focus()
    await user.keyboard('{ArrowUp}')
    expect(star(4)).toBeChecked()
    await user.keyboard('{ArrowDown}{ArrowDown}')
    expect(star(2)).toBeChecked()
  })

  it('selects a focused star with Space', async () => {
    const user = userEvent.setup()
    render(null)
    star(4).focus()
    await user.keyboard(' ')
    expect(star(4)).toBeChecked()
  })

  it('ignores unrelated keys', async () => {
    const user = userEvent.setup()
    render(2)
    star(2).focus()
    await user.keyboard('a')
    expect(star(2)).toBeChecked()
  })
})
