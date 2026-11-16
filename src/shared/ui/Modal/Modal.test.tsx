import { StrictMode, useState } from 'react'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createInstance } from 'i18next'
import { I18nextProvider, initReactI18next } from 'react-i18next'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { commonLocales } from '@/shared/config'
import { Modal, type ModalVariant } from './Modal'

const i18n = createInstance()
void i18n.use(initReactI18next).init({
  lng: 'en',
  defaultNS: 'common',
  resources: { en: { common: commonLocales.en } },
  interpolation: { escapeValue: false },
})

const renderUi = (ui: React.ReactElement) => render(<I18nextProvider i18n={i18n}>{ui}</I18nextProvider>)

function Harness() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button onClick={() => setOpen(true)}>Open</button>
      <Modal open={open} onClose={() => setOpen(false)} title="Filters">
        <input aria-label="Name" />
        <button>Apply</button>
      </Modal>
    </>
  )
}

// Trigger A opens modal A, which contains a button that opens modal B
function StackedHarness({ onA = () => {}, onB = () => {} }: { onA?: () => void; onB?: () => void }) {
  const [a, setA] = useState(false)
  const [b, setB] = useState(false)
  return (
    <>
      <button onClick={() => setA(true)}>OpenA</button>
      <Modal open={a} onClose={() => { onA(); setA(false) }} title="A">
        <p>A body</p>
        <button onClick={() => setB(true)}>OpenB</button>
      </Modal>
      <Modal open={b} onClose={() => { onB(); setB(false) }} title="B">
        <button>InnerB</button>
      </Modal>
    </>
  )
}

const scrim = () => document.querySelector('[aria-hidden="true"].bg-scrim') as HTMLElement

afterEach(() => {
  vi.restoreAllMocks()
  document.body.style.overflow = ''
  document.body.style.paddingRight = ''
})

describe('Modal', () => {
  it('renders nothing when closed', () => {
    renderUi(<Modal open={false} onClose={() => {}} title="Filters"><p>Body</p></Modal>)
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('is named by its title or by aria-label', () => {
    const { rerender } = renderUi(<Modal open onClose={() => {}} title="Filters"><p>Body</p></Modal>)
    expect(screen.getByRole('dialog', { name: 'Filters' })).toBeInTheDocument()
    rerender(
      <I18nextProvider i18n={i18n}>
        <Modal open onClose={() => {}} aria-label="Menu"><p>Body</p></Modal>
      </I18nextProvider>,
    )
    expect(screen.getByRole('dialog', { name: 'Menu' })).toBeInTheDocument()
  })

  it('uses the shared ui.close label on the close button', () => {
    renderUi(<Modal open onClose={() => {}} title="Filters"><p>Body</p></Modal>)
    expect(screen.getByRole('button', { name: commonLocales.en.ui.close })).toBeInTheDocument()
  })

  it('moves focus inside on open and returns it to the trigger on close', async () => {
    const user = userEvent.setup()
    renderUi(<Harness />)
    const trigger = screen.getByRole('button', { name: 'Open' })
    await user.click(trigger)
    expect(screen.getByRole('dialog')).toContainElement(document.activeElement as HTMLElement)
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(trigger).toHaveFocus()
  })

  it('traps focus with Tab and Shift+Tab', async () => {
    const user = userEvent.setup()
    renderUi(<Harness />)
    await user.click(screen.getByRole('button', { name: 'Open' }))
    const close = screen.getByRole('button', { name: 'Close' })
    const apply = screen.getByRole('button', { name: 'Apply' })
    expect(close).toHaveFocus()
    await user.tab({ shift: true })
    expect(apply).toHaveFocus()
    await user.tab()
    expect(close).toHaveFocus()
  })

  it('uses the on-scrim tone for the close button only in fullscreen', () => {
    const { rerender } = renderUi(<Modal open onClose={() => {}} title="F" variant="fullscreen"><p>Body</p></Modal>)
    expect(screen.getByRole('button', { name: 'Close' })).toHaveClass('text-on-scrim')
    rerender(<I18nextProvider i18n={i18n}><Modal open onClose={() => {}} title="F" variant="modal"><p>Body</p></Modal></I18nextProvider>)
    expect(screen.getByRole('button', { name: 'Close' })).not.toHaveClass('text-on-scrim')
  })

  it('closes on scrim click and on the close button', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    renderUi(<Modal open onClose={onClose} title="Filters"><p>Body</p></Modal>)
    await user.click(scrim())
    expect(onClose).toHaveBeenCalledTimes(1)
    await user.click(screen.getByRole('button', { name: 'Close' }))
    expect(onClose).toHaveBeenCalledTimes(2)
  })

  it('renders into document.body, outside the render container', () => {
    const { container } = renderUi(<Modal open onClose={() => {}} title="Filters"><p>Body</p></Modal>)
    expect(container).toBeEmptyDOMElement()
    expect(document.body).toContainElement(screen.getByRole('dialog'))
  })

  it('does not bubble clicks through the React tree to an ancestor', async () => {
    const user = userEvent.setup()
    const onParentClick = vi.fn()
    renderUi(
      <div onClick={onParentClick}>
        <Modal open onClose={() => {}} title="Filters"><button>Apply</button></Modal>
      </div>,
    )
    await user.click(screen.getByRole('button', { name: 'Apply' }))
    await user.click(scrim())
    expect(onParentClick).not.toHaveBeenCalled()
  })

  it('locks body scroll and restores the previous value', () => {
    document.body.style.overflow = 'scroll'
    const { rerender } = renderUi(<Modal open onClose={() => {}} title="A"><p>Body</p></Modal>)
    expect(document.body.style.overflow).toBe('hidden')
    rerender(
      <I18nextProvider i18n={i18n}>
        <Modal open={false} onClose={() => {}} title="A"><p>Body</p></Modal>
      </I18nextProvider>,
    )
    expect(document.body.style.overflow).toBe('scroll')
    document.body.style.overflow = ''
  })

  it('keeps scroll locked until the last stacked modal closes and only the topmost closes on Esc', async () => {
    const user = userEvent.setup()
    const onCloseA = vi.fn()
    const onCloseB = vi.fn()
    const ui = (a: boolean, b: boolean) => (
      <I18nextProvider i18n={i18n}>
        <Modal open={a} onClose={onCloseA} title="A"><p>A body</p></Modal>
        <Modal open={b} onClose={onCloseB} title="B"><button>Inner</button></Modal>
      </I18nextProvider>
    )
    const { rerender } = render(ui(true, true))
    expect(document.body.style.overflow).toBe('hidden')

    await user.keyboard('{Escape}')
    expect(onCloseB).toHaveBeenCalledTimes(1)
    expect(onCloseA).not.toHaveBeenCalled()

    rerender(ui(true, false))
    expect(document.body.style.overflow).toBe('hidden')
    rerender(ui(false, false))
    expect(document.body.style.overflow).toBe('')
  })
})

describe('Modal keyboard edge cases', () => {
  it('ignores Esc that was already default-prevented', () => {
    const onClose = vi.fn()
    renderUi(<Modal open onClose={onClose} title="Filters"><p>Body</p></Modal>)
    const e = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
    e.preventDefault()
    document.dispatchEvent(e)
    expect(onClose).not.toHaveBeenCalled()
  })

  it('ignores Esc during IME composition', () => {
    const onClose = vi.fn()
    renderUi(<Modal open onClose={onClose} title="Filters"><p>Body</p></Modal>)
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true, isComposing: true }))
    expect(onClose).not.toHaveBeenCalled()
  })

  it('stops other document listeners from seeing a handled Esc', () => {
    renderUi(<Modal open onClose={() => {}} title="Filters"><p>Body</p></Modal>)
    const later = vi.fn()
    document.addEventListener('keydown', later)
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
    document.removeEventListener('keydown', later)
    expect(later).not.toHaveBeenCalled()
  })

  it('calls the latest onClose after a re-render', async () => {
    const user = userEvent.setup()
    const first = vi.fn()
    const second = vi.fn()
    const ui = (fn: () => void) => (
      <I18nextProvider i18n={i18n}>
        <Modal open onClose={fn} title="Filters"><p>Body</p></Modal>
      </I18nextProvider>
    )
    const { rerender } = render(ui(first))
    rerender(ui(second))
    await user.keyboard('{Escape}')
    expect(second).toHaveBeenCalledTimes(1)
    expect(first).not.toHaveBeenCalled()
  })

  it('keeps focus on the close button when it is the only focusable element', async () => {
    const user = userEvent.setup()
    renderUi(<Modal open onClose={() => {}} title="Filters"><p>Body</p></Modal>)
    const close = screen.getByRole('button', { name: 'Close' })
    expect(close).toHaveFocus()
    await user.tab()
    expect(close).toHaveFocus()
    await user.tab({ shift: true })
    expect(close).toHaveFocus()
  })

  it('treats an empty title as absent and uses aria-label', () => {
    renderUi(<Modal open onClose={() => {}} title="" aria-label="Menu"><p>Body</p></Modal>)
    expect(screen.getByRole('dialog', { name: 'Menu' })).toBeInTheDocument()
    expect(screen.queryByRole('heading')).toBeNull()
  })
})

describe('Modal variants', () => {
  const variants: ModalVariant[] = ['sheet', 'modal', 'drawer', 'fullscreen']

  it.each(variants)('%s is a named dialog that closes on Esc, scrim click and the close button', async (variant) => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    renderUi(
      <Modal open onClose={onClose} title="Filters" variant={variant}><p>Body</p></Modal>,
    )
    expect(screen.getByRole('dialog', { name: 'Filters' })).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledTimes(1)
    await user.click(scrim())
    expect(onClose).toHaveBeenCalledTimes(2)
    await user.click(screen.getByRole('button', { name: 'Close' }))
    expect(onClose).toHaveBeenCalledTimes(3)
  })

  it.each(variants)('%s traps focus inside its panel', async (variant) => {
    const user = userEvent.setup()
    renderUi(
      <Modal open onClose={() => {}} title="Filters" variant={variant}>
        <button>Apply</button>
      </Modal>,
    )
    const close = screen.getByRole('button', { name: 'Close' })
    const apply = screen.getByRole('button', { name: 'Apply' })
    expect(close).toHaveFocus()
    await user.tab({ shift: true })
    expect(apply).toHaveFocus()
    await user.tab()
    expect(close).toHaveFocus()
  })

  it('fullscreen without a title fills the screen on the strong scrim and closes', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    renderUi(<Modal open onClose={onClose} aria-label="Photos" variant="fullscreen"><p>Body</p></Modal>)
    const dialog = screen.getByRole('dialog', { name: 'Photos' })
    expect(dialog).toHaveClass('h-full', 'w-full', 'bg-scrim-strong')
    expect(screen.queryByRole('heading')).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Close' }))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('drawer without a title is named by aria-label and closes', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    renderUi(<Modal open onClose={onClose} aria-label="Menu" variant="drawer"><p>Body</p></Modal>)
    expect(screen.getByRole('dialog', { name: 'Menu' })).toBeInTheDocument()
    expect(screen.queryByRole('heading')).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Close' }))
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})

describe('Modal focus return', () => {
  it('returns focus to the trigger when closed by the close button', async () => {
    const user = userEvent.setup()
    renderUi(<Harness />)
    const trigger = screen.getByRole('button', { name: 'Open' })
    await user.click(trigger)
    await user.click(screen.getByRole('button', { name: 'Close' }))
    expect(trigger).toHaveFocus()
  })

  it('returns focus to the trigger when closed by the scrim', async () => {
    const user = userEvent.setup()
    renderUi(<Harness />)
    const trigger = screen.getByRole('button', { name: 'Open' })
    await user.click(trigger)
    await user.click(scrim())
    expect(trigger).toHaveFocus()
  })

  it('returns focus to the element that opened the inner modal when it closes', async () => {
    const user = userEvent.setup()
    renderUi(<StackedHarness />)
    await user.click(screen.getByRole('button', { name: 'OpenA' }))
    const openB = screen.getByRole('button', { name: 'OpenB' })
    await user.click(openB)
    expect(screen.getByRole('dialog', { name: 'B' })).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog', { name: 'B' })).toBeNull()
    expect(openB).toHaveFocus()
    await user.keyboard('{Escape}')
    expect(screen.getByRole('button', { name: 'OpenA' })).toHaveFocus()
  })

  it('returns focus to the trigger after rapid open and close cycles', async () => {
    const user = userEvent.setup()
    renderUi(<Harness />)
    const trigger = screen.getByRole('button', { name: 'Open' })
    for (let i = 0; i < 5; i++) {
      await user.click(trigger)
      await user.keyboard('{Escape}')
    }
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(trigger).toHaveFocus()
    expect(document.body.style.overflow).toBe('')
  })

  it('pulls focus back inside when it has escaped to the page', async () => {
    const user = userEvent.setup()
    renderUi(<Harness />)
    await user.click(screen.getByRole('button', { name: 'Open' }))
    const dialog = screen.getByRole('dialog')
    const title = screen.getByRole('heading', { name: 'Filters' })
    await user.click(title)
    expect(document.activeElement).toBe(document.body)
    await user.tab()
    expect(dialog).toContainElement(document.activeElement as HTMLElement)
  })

  it('closes on Esc when focus was lost to the page by clicking non-focusable content', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    renderUi(<Modal open onClose={onClose} title="Filters"><p>Body text</p></Modal>)
    await user.click(screen.getByText('Body text'))
    expect(document.activeElement).toBe(document.body)
    await user.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})

describe('Modal stacking', () => {
  it('after the top modal closes, Esc goes to the modal below', async () => {
    const user = userEvent.setup()
    const onCloseA = vi.fn()
    const onCloseB = vi.fn()
    const ui = (a: boolean, b: boolean) => (
      <I18nextProvider i18n={i18n}>
        <Modal open={a} onClose={onCloseA} title="A"><p>A body</p></Modal>
        <Modal open={b} onClose={onCloseB} title="B"><p>B body</p></Modal>
      </I18nextProvider>
    )
    const { rerender } = render(ui(true, true))
    rerender(ui(true, false))
    await user.keyboard('{Escape}')
    expect(onCloseA).toHaveBeenCalledTimes(1)
    expect(onCloseB).not.toHaveBeenCalled()
  })

  it('unmounting the top modal while open hands Esc to the modal below and keeps scroll locked', async () => {
    const user = userEvent.setup()
    const onCloseA = vi.fn()
    const onCloseB = vi.fn()
    const { rerender } = render(
      <I18nextProvider i18n={i18n}>
        <Modal open onClose={onCloseA} title="A"><p>A body</p></Modal>
        <Modal open onClose={onCloseB} title="B"><p>B body</p></Modal>
      </I18nextProvider>,
    )
    rerender(
      <I18nextProvider i18n={i18n}>
        <Modal open onClose={onCloseA} title="A"><p>A body</p></Modal>
      </I18nextProvider>,
    )
    expect(document.body.style.overflow).toBe('hidden')
    await user.keyboard('{Escape}')
    expect(onCloseA).toHaveBeenCalledTimes(1)
  })

  it('a stacked close via Esc in the inner modal does not close the outer one', async () => {
    const user = userEvent.setup()
    const onA = vi.fn()
    const onB = vi.fn()
    renderUi(<StackedHarness onA={onA} onB={onB} />)
    await user.click(screen.getByRole('button', { name: 'OpenA' }))
    await user.click(screen.getByRole('button', { name: 'OpenB' }))
    await user.keyboard('{Escape}')
    expect(onB).toHaveBeenCalledTimes(1)
    expect(onA).not.toHaveBeenCalled()
    expect(screen.getByRole('dialog', { name: 'A' })).toBeInTheDocument()
  })

  it('Esc closes the most recently opened modal regardless of render order (portaled in open order)', async () => {
    const user = userEvent.setup()
    const onCloseA = vi.fn()
    const onCloseB = vi.fn()
    const ui = (a: boolean, b: boolean) => (
      <I18nextProvider i18n={i18n}>
        <Modal open={a} onClose={onCloseA} title="A"><p>A body</p></Modal>
        <Modal open={b} onClose={onCloseB} title="B"><p>B body</p></Modal>
      </I18nextProvider>
    )
    const { rerender } = render(ui(false, true))
    rerender(ui(true, true))
    await user.keyboard('{Escape}')
    expect(onCloseA).toHaveBeenCalledTimes(1)
    expect(onCloseB).not.toHaveBeenCalled()
  })
})

describe('Modal scroll lock', () => {
  // jsdom has no layout: fake a 15px scrollbar (innerWidth 1024 - clientWidth 1009)
  const fakeScrollbar = () => {
    vi.spyOn(window, 'innerWidth', 'get').mockReturnValue(1024)
    vi.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(1009)
  }

  it('compensates the scrollbar width with padding and restores the original body padding', () => {
    fakeScrollbar()
    document.body.style.paddingRight = '8px'
    const { rerender } = renderUi(<Modal open onClose={() => {}} title="A"><p>Body</p></Modal>)
    expect(document.body.style.paddingRight).toBe('23px')
    rerender(
      <I18nextProvider i18n={i18n}>
        <Modal open={false} onClose={() => {}} title="A"><p>Body</p></Modal>
      </I18nextProvider>,
    )
    expect(document.body.style.paddingRight).toBe('8px')
    expect(document.body.style.overflow).toBe('')
  })

  it('does not change body padding when there is no scrollbar', () => {
    vi.spyOn(window, 'innerWidth', 'get').mockReturnValue(1024)
    vi.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(1024)
    document.body.style.paddingRight = '8px'
    renderUi(<Modal open onClose={() => {}} title="A"><p>Body</p></Modal>)
    expect(document.body.style.paddingRight).toBe('8px')
  })

  it('keeps the compensated padding while a stacked modal is open and restores it at the end', async () => {
    fakeScrollbar()
    document.body.style.paddingRight = '8px'
    const user = userEvent.setup()
    renderUi(<StackedHarness />)
    await user.click(screen.getByRole('button', { name: 'OpenA' }))
    await user.click(screen.getByRole('button', { name: 'OpenB' }))
    expect(document.body.style.paddingRight).toBe('23px')
    await user.keyboard('{Escape}')
    expect(document.body.style.paddingRight).toBe('23px')
    expect(document.body.style.overflow).toBe('hidden')
    await user.keyboard('{Escape}')
    expect(document.body.style.paddingRight).toBe('8px')
    expect(document.body.style.overflow).toBe('')
  })

  it('releases the scroll lock and restores body styles when unmounted while open', () => {
    document.body.style.overflow = 'auto'
    const { unmount } = renderUi(<Modal open onClose={() => {}} title="A"><p>Body</p></Modal>)
    expect(document.body.style.overflow).toBe('hidden')
    unmount()
    expect(document.body.style.overflow).toBe('auto')
  })

  it('does not leak the lock when a modal is closed and reopened repeatedly', () => {
    document.body.style.overflow = 'auto'
    const ui = (open: boolean) => (
      <I18nextProvider i18n={i18n}>
        <Modal open={open} onClose={() => {}} title="A"><p>Body</p></Modal>
      </I18nextProvider>
    )
    const { rerender } = render(ui(false))
    for (let i = 0; i < 5; i++) {
      rerender(ui(true))
      rerender(ui(false))
    }
    expect(document.body.style.overflow).toBe('auto')
  })

  it('restores body styles after StrictMode double-invoked effects', () => {
    document.body.style.overflow = 'auto'
    const { rerender } = render(
      <StrictMode>
        <I18nextProvider i18n={i18n}>
          <Modal open onClose={() => {}} title="A"><p>Body</p></Modal>
        </I18nextProvider>
      </StrictMode>,
    )
    expect(document.body.style.overflow).toBe('hidden')
    rerender(
      <StrictMode>
        <I18nextProvider i18n={i18n}>
          <Modal open={false} onClose={() => {}} title="A"><p>Body</p></Modal>
        </I18nextProvider>
      </StrictMode>,
    )
    expect(document.body.style.overflow).toBe('auto')
  })
})

describe('Modal interaction gaps', () => {
  it('does not close when the user clicks inside the panel', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    renderUi(<Modal open onClose={onClose} title="Filters"><p>Body text</p></Modal>)
    await user.click(screen.getByText('Body text'))
    await user.click(screen.getByRole('dialog'))
    expect(onClose).not.toHaveBeenCalled()
  })

  it('exposes itself as a modal dialog', () => {
    renderUi(<Modal open onClose={() => {}} title="Filters"><p>Body</p></Modal>)
    expect(screen.getByRole('dialog', { name: 'Filters' })).toHaveAttribute('aria-modal', 'true')
  })

  it('closes on Esc while an input inside the modal has focus', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    renderUi(
      <Modal open onClose={onClose} title="Filters">
        <input aria-label="Name" />
      </Modal>,
    )
    await user.click(screen.getByRole('textbox', { name: 'Name' }))
    await user.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('does not react to Esc when closed', () => {
    const onClose = vi.fn()
    renderUi(<Modal open={false} onClose={onClose} title="Filters"><p>Body</p></Modal>)
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
    expect(onClose).not.toHaveBeenCalled()
  })

  it('keeps Tab inside the topmost modal and never reaches the modal below', async () => {
    const user = userEvent.setup()
    renderUi(
      <>
        <Modal open onClose={() => {}} title="A"><button>A1</button></Modal>
        <Modal open onClose={() => {}} title="B"><button>B1</button></Modal>
      </>,
    )
    const dialogB = screen.getByRole('dialog', { name: 'B' })
    expect(within(dialogB).getByRole('button', { name: 'Close' })).toHaveFocus()
    for (let i = 0; i < 4; i++) {
      await user.tab()
      expect(dialogB).toContainElement(document.activeElement as HTMLElement)
    }
    for (let i = 0; i < 4; i++) {
      await user.tab({ shift: true })
      expect(dialogB).toContainElement(document.activeElement as HTMLElement)
    }
  })
})
