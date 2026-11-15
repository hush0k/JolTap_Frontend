import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createInstance } from 'i18next'
import type { ReactElement } from 'react'
import { I18nextProvider, initReactI18next } from 'react-i18next'
import { describe, expect, it, vi } from 'vitest'
import { commonLocales } from '@/shared/config'
import { Stepper } from './Stepper'
import stepperSource from './Stepper.tsx?raw'

const i18n = createInstance()
void i18n.use(initReactI18next).init({
  lng: 'en',
  resources: { en: { common: commonLocales.en } },
  interpolation: { escapeValue: false },
})

const renderUi = (ui: ReactElement) => render(<I18nextProvider i18n={i18n}>{ui}</I18nextProvider>)

const dec = () => screen.getByRole('button', { name: 'Decrease' })
const inc = () => screen.getByRole('button', { name: 'Increase' })

describe('Stepper', () => {
  it('calls onChange with value plus and minus step', async () => {
    const onChange = vi.fn()
    renderUi(<Stepper value={4} step={2} onChange={onChange} aria-label="Passengers" />)
    await userEvent.click(inc())
    expect(onChange).toHaveBeenLastCalledWith(6)
    await userEvent.click(dec())
    expect(onChange).toHaveBeenLastCalledWith(2)
  })

  it('disables decrease at min and increase at max', () => {
    const { rerender } = renderUi(<Stepper value={1} onChange={() => {}} aria-label="Passengers" />)
    expect(dec()).toBeDisabled()
    expect(inc()).toBeEnabled()
    rerender(
      <I18nextProvider i18n={i18n}>
        <Stepper value={10} onChange={() => {}} aria-label="Passengers" />
      </I18nextProvider>,
    )
    expect(inc()).toBeDisabled()
    expect(dec()).toBeEnabled()
  })

  it('disables both buttons when disabled', () => {
    renderUi(<Stepper value={5} onChange={() => {}} disabled aria-label="Passengers" />)
    expect(dec()).toBeDisabled()
    expect(inc()).toBeDisabled()
  })

  it('shows the value in a polite live region', () => {
    renderUi(<Stepper value={3} onChange={() => {}} aria-label="Passengers" />)
    expect(screen.getByText('3')).toHaveAttribute('aria-live', 'polite')
  })

  it('names the group by its label', () => {
    renderUi(<Stepper value={3} onChange={() => {}} label="Passengers" />)
    expect(screen.getByRole('group', { name: 'Passengers' })).toBeInTheDocument()
  })

  it('shows the error with alert role and marks the group invalid', () => {
    renderUi(<Stepper value={3} onChange={() => {}} aria-label="Passengers" error="Too many" />)
    expect(screen.getByRole('alert')).toHaveTextContent('Too many')
    const group = screen.getByRole('group', { name: 'Passengers' })
    expect(group).toHaveAttribute('aria-invalid', 'true')
    expect(group).toHaveAccessibleDescription('Too many')
  })

  it('shows a hint', () => {
    renderUi(<Stepper value={3} onChange={() => {}} aria-label="Passengers" hint="Up to 10" />)
    expect(screen.getByRole('group')).toHaveAccessibleDescription('Up to 10')
  })

  describe('stepping and clamping', () => {
    it('clamps increase to max when the step would overshoot', async () => {
      const onChange = vi.fn()
      renderUi(<Stepper value={9} step={5} max={10} onChange={onChange} aria-label="P" />)
      await userEvent.click(inc())
      expect(onChange).toHaveBeenLastCalledWith(10)
    })

    it('clamps decrease to min when the step would undershoot', async () => {
      const onChange = vi.fn()
      renderUi(<Stepper value={3} step={5} min={1} onChange={onChange} aria-label="P" />)
      await userEvent.click(dec())
      expect(onChange).toHaveBeenLastCalledWith(1)
    })

    it('does not call onChange when a disabled button is clicked', async () => {
      const onChange = vi.fn()
      renderUi(<Stepper value={1} min={1} max={10} onChange={onChange} aria-label="P" />)
      await userEvent.click(dec())
      expect(onChange).not.toHaveBeenCalled()
    })

    it('does not call onChange when disabled, even in range', async () => {
      const onChange = vi.fn()
      renderUi(<Stepper value={5} onChange={onChange} disabled aria-label="P" />)
      await userEvent.click(inc())
      await userEvent.click(dec())
      expect(onChange).not.toHaveBeenCalled()
    })

    it('uses min 1 and max 10 by default', async () => {
      const onChange = vi.fn()
      const { rerender } = renderUi(<Stepper value={10} onChange={onChange} aria-label="P" />)
      expect(inc()).toBeDisabled()
      rerender(
        <I18nextProvider i18n={i18n}>
          <Stepper value={1} onChange={onChange} aria-label="P" />
        </I18nextProvider>,
      )
      expect(dec()).toBeDisabled()
    })

    it('steps in from an out-of-range value without normalising it', async () => {
      const onChange = vi.fn()
      renderUi(<Stepper value={0} min={1} max={10} onChange={onChange} aria-label="P" />)
      await userEvent.click(inc())
      expect(onChange).toHaveBeenLastCalledWith(1)
    })

    it('falls back to step 1 when step is not positive', async () => {
      const onChange = vi.fn()
      renderUi(<Stepper value={4} step={0} onChange={onChange} aria-label="P" />)
      await userEvent.click(inc())
      expect(onChange).toHaveBeenLastCalledWith(5)
    })

    it('steps with keyboard Enter on the focused button', async () => {
      const user = userEvent.setup()
      const onChange = vi.fn()
      renderUi(<Stepper value={4} onChange={onChange} aria-label="P" />)
      inc().focus()
      await user.keyboard('{Enter}')
      expect(onChange).toHaveBeenLastCalledWith(5)
    })
  })

  describe('label and group', () => {
    it('uses aria-label as the group name when there is no visible label', () => {
      renderUi(<Stepper value={3} onChange={() => {}} aria-label="Adults" />)
      expect(screen.getByRole('group', { name: 'Adults' })).toBeInTheDocument()
    })

    it('prefers the visible label over aria-label for the group name', () => {
      renderUi(<Stepper value={3} onChange={() => {}} label="Guests" aria-label="Adults" />)
      const group = screen.getByRole('group', { name: 'Guests' })
      expect(group).not.toHaveAccessibleName('Adults')
    })

    it('keeps group names separate when two steppers share a page', () => {
      renderUi(
        <>
          <Stepper value={1} onChange={() => {}} label="Adults" />
          <Stepper value={2} onChange={() => {}} label="Children" />
        </>,
      )
      expect(screen.getByRole('group', { name: 'Adults' })).toBeInTheDocument()
      expect(screen.getByRole('group', { name: 'Children' })).toBeInTheDocument()
    })

    it('uses the id prop as the group id', () => {
      renderUi(<Stepper value={3} onChange={() => {}} aria-label="P" id="guests" />)
      expect(screen.getByRole('group')).toHaveAttribute('id', 'guests')
    })

    it('has no accessible description when there is neither hint nor error', () => {
      renderUi(<Stepper value={3} onChange={() => {}} aria-label="P" />)
      expect(screen.getByRole('group')).not.toHaveAttribute('aria-describedby')
      expect(screen.getByRole('group')).not.toHaveAttribute('aria-invalid')
    })
  })

  describe('error and hint', () => {
    it('shows the error instead of the hint when both are set', () => {
      renderUi(
        <Stepper value={3} onChange={() => {}} aria-label="P" hint="Up to 10" error="Too many" />,
      )
      expect(screen.getByRole('alert')).toHaveTextContent('Too many')
      expect(screen.queryByText('Up to 10')).not.toBeInTheDocument()
      expect(screen.getByRole('group')).toHaveAccessibleDescription('Too many')
    })

    it('shows the hint again once the error is cleared', () => {
      const { rerender } = renderUi(
        <Stepper value={3} onChange={() => {}} aria-label="P" hint="Up to 10" error="Too many" />,
      )
      rerender(
        <I18nextProvider i18n={i18n}>
          <Stepper value={3} onChange={() => {}} aria-label="P" hint="Up to 10" />
        </I18nextProvider>,
      )
      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
      expect(screen.getByRole('group')).toHaveAccessibleDescription('Up to 10')
      expect(screen.getByRole('group')).not.toHaveAttribute('aria-invalid')
    })

    it('hides the error and shows the hint when disabled', () => {
      renderUi(
        <Stepper value={3} onChange={() => {}} aria-label="P" disabled hint="Up to 10" error="Too many" />,
      )
      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
      expect(screen.getByRole('group')).not.toHaveAttribute('aria-invalid')
      expect(screen.getByRole('group')).toHaveAccessibleDescription('Up to 10')
    })

    it('renders no message element when disabled with only an error', () => {
      renderUi(<Stepper value={3} onChange={() => {}} aria-label="P" disabled error="Too many" />)
      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
      expect(screen.getByRole('group')).not.toHaveAccessibleDescription()
    })
  })

  describe('hidden input', () => {
    it('renders a hidden input with the name and current value', () => {
      const { container } = renderUi(
        <Stepper value={4} onChange={() => {}} aria-label="P" name="adults" />,
      )
      const input = container.querySelector('input[name="adults"]')
      expect(input).toHaveAttribute('type', 'hidden')
      expect(input).toHaveValue('4')
    })

    it('keeps the hidden input in sync with the value prop', () => {
      const { container, rerender } = renderUi(
        <Stepper value={4} onChange={() => {}} aria-label="P" name="adults" />,
      )
      rerender(
        <I18nextProvider i18n={i18n}>
          <Stepper value={6} onChange={() => {}} aria-label="P" name="adults" />
        </I18nextProvider>,
      )
      expect(container.querySelector('input[name="adults"]')).toHaveValue('6')
    })

    it('disables the hidden input when the stepper is disabled', () => {
      const { container } = renderUi(
        <Stepper value={4} onChange={() => {}} aria-label="P" name="adults" disabled />,
      )
      expect(container.querySelector('input[name="adults"]')).toBeDisabled()
    })

    it('renders no hidden input when name is not set', () => {
      const { container } = renderUi(<Stepper value={4} onChange={() => {}} aria-label="P" />)
      expect(container.querySelector('input')).toBeNull()
    })
  })

  describe('design tokens', () => {
    it('uses no hardcoded hex colors in the source', () => {
      expect(stepperSource.match(/#[0-9a-fA-F]{3,8}\b/g)).toBeNull()
    })
  })
})
