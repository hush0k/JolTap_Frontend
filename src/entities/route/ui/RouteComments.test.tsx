import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { renderWithI18n } from '@/shared/lib/testing'
import { routeLocales } from '../locales'
import { RouteComments } from './RouteComments'

const render = (ui: React.ReactElement) => renderWithI18n(ui, { route: routeLocales.en })

describe('RouteComments', () => {
  it('renders nothing without a count and without a comments slot', () => {
    const { container } = render(<RouteComments count={0} open={false} onToggle={() => {}} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('shows the slot only while open and toggles on click', async () => {
    const user = userEvent.setup()
    const onToggle = vi.fn()
    const { rerender } = render(<RouteComments count={5} open={false} onToggle={onToggle}><p>slot</p></RouteComments>)
    expect(screen.queryByText('slot')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'View all comments (5)' }))
    expect(onToggle).toHaveBeenCalledTimes(1)
    rerender(<RouteComments count={5} open onToggle={onToggle}><p>slot</p></RouteComments>)
    expect(screen.getByText('slot')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Hide comments' })).toHaveAttribute('aria-expanded', 'true')
  })

  it('uses a label without a count when the count is unknown', () => {
    render(<RouteComments count={0} open={false} onToggle={() => {}}><p>slot</p></RouteComments>)
    expect(screen.getByRole('button', { name: 'View comments' })).toBeInTheDocument()
  })
})
