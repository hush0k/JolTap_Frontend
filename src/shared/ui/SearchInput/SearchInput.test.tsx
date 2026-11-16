import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createInstance } from 'i18next'
import type { ReactElement } from 'react'
import { createRef, useState } from 'react'
import { I18nextProvider, initReactI18next } from 'react-i18next'
import { describe, expect, it, vi } from 'vitest'
import { commonLocales } from '@/shared/config'
import { SearchInput } from './SearchInput'

const i18n = createInstance()
void i18n.use(initReactI18next).init({
  lng: 'en',
  resources: { en: { common: commonLocales.en } },
  interpolation: { escapeValue: false },
})

const renderUi = (ui: ReactElement) => render(<I18nextProvider i18n={i18n}>{ui}</I18nextProvider>)

const clearBtn = () => screen.queryByRole('button', { name: 'Clear search' })

describe('SearchInput', () => {
  it('has the searchbox role with the default name', () => {
    renderUi(<SearchInput />)
    expect(screen.getByRole('searchbox', { name: 'Search' })).toBeInTheDocument()
  })

  it('lets the label prop override the name', () => {
    renderUi(<SearchInput label="Find routes" />)
    expect(screen.getByRole('searchbox', { name: 'Find routes' })).toBeInTheDocument()
  })

  it('shows the clear button only when there is a value', async () => {
    renderUi(<SearchInput />)
    expect(clearBtn()).toBeNull()
    await userEvent.type(screen.getByRole('searchbox'), 'abc')
    expect(clearBtn()).toBeInTheDocument()
  })

  it('clears in uncontrolled mode, focuses the field and calls callbacks', async () => {
    const onClear = vi.fn()
    const onChange = vi.fn()
    renderUi(<SearchInput onClear={onClear} onChange={onChange} />)
    const input = screen.getByRole('searchbox')
    await userEvent.type(input, 'abc')
    onChange.mockClear()
    await userEvent.click(clearBtn()!)
    expect(input).toHaveValue('')
    expect(clearBtn()).toBeNull()
    expect(input).toHaveFocus()
    expect(onClear).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange.mock.calls[0][0].target.value).toBe('')
  })

  it('in controlled mode reports "" and leaves the value to the parent', async () => {
    const onClear = vi.fn()
    const values: string[] = []
    const onChange = vi.fn((e: { target: { value: string } }) => values.push(e.target.value))
    renderUi(<SearchInput value="abc" onChange={onChange} onClear={onClear} />)
    await userEvent.click(clearBtn()!)
    expect(values).toEqual([''])
    expect(onClear).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('searchbox')).toHaveValue('abc')
  })

  it('works with a parent that applies the change', async () => {
    function Parent() {
      const [v, setV] = useState('abc')
      return <SearchInput value={v} onChange={(e) => setV(e.target.value)} />
    }
    renderUi(<Parent />)
    await userEvent.click(clearBtn()!)
    expect(screen.getByRole('searchbox')).toHaveValue('')
    expect(clearBtn()).toBeNull()
  })

  it('shows the clear button right away when defaultValue is non-empty', () => {
    renderUi(<SearchInput defaultValue="abc" />)
    expect(screen.getByRole('searchbox')).toHaveValue('abc')
    expect(clearBtn()).toBeInTheDocument()
  })

  it('does not show the clear button for an empty defaultValue', () => {
    renderUi(<SearchInput defaultValue="" />)
    expect(clearBtn()).toBeNull()
  })

  it('shows the clear button again after the user types following a clear', async () => {
    renderUi(<SearchInput defaultValue="abc" />)
    await userEvent.click(clearBtn()!)
    expect(clearBtn()).toBeNull()
    await userEvent.type(screen.getByRole('searchbox'), 'x')
    expect(screen.getByRole('searchbox')).toHaveValue('x')
    expect(clearBtn()).toBeInTheDocument()
  })

  it('clear button is enabled and does not submit an enclosing form', async () => {
    const onSubmit = vi.fn((e: { preventDefault: () => void }) => e.preventDefault())
    renderUi(
      <form onSubmit={onSubmit}>
        <SearchInput defaultValue="abc" />
      </form>,
    )
    const btn = clearBtn()!
    expect(btn).toBeEnabled()
    await userEvent.click(btn)
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('in controlled mode shows the clear button only while the parent value is non-empty', () => {
    const { rerender } = renderUi(<SearchInput value="" onChange={() => {}} />)
    expect(clearBtn()).toBeNull()
    rerender(
      <I18nextProvider i18n={i18n}>
        <SearchInput value="abc" onChange={() => {}} />
      </I18nextProvider>,
    )
    expect(clearBtn()).toBeInTheDocument()
  })

  it('in controlled mode returns focus to the field after clearing', async () => {
    function Parent() {
      const [v, setV] = useState('abc')
      return <SearchInput value={v} onChange={(e) => setV(e.target.value)} />
    }
    renderUi(<Parent />)
    await userEvent.click(clearBtn()!)
    expect(screen.getByRole('searchbox')).toHaveFocus()
  })

  it('has no clear button when disabled, and the field cannot be edited', async () => {
    const onChange = vi.fn()
    renderUi(<SearchInput defaultValue="abc" disabled onChange={onChange} />)
    expect(clearBtn()).toBeNull()
    const input = screen.getByRole('searchbox')
    expect(input).toBeDisabled()
    await userEvent.type(input, 'x')
    expect(input).toHaveValue('abc')
    expect(onChange).not.toHaveBeenCalled()
  })

  it('associates the label with a custom id', () => {
    renderUi(<SearchInput id="trip-search" />)
    expect(screen.getByRole('searchbox', { name: 'Search' })).toHaveAttribute('id', 'trip-search')
  })

  it('forwards event handlers such as onKeyDown to the input', async () => {
    const onKeyDown = vi.fn()
    renderUi(<SearchInput onKeyDown={onKeyDown} />)
    await userEvent.type(screen.getByRole('searchbox'), 'a{Enter}')
    expect(onKeyDown).toHaveBeenCalledTimes(2)
    expect(onKeyDown.mock.calls[1][0].key).toBe('Enter')
  })

  it('passes ref and other props to the input', () => {
    const ref = createRef<HTMLInputElement>()
    renderUi(<SearchInput ref={ref} placeholder="Where to?" name="q" />)
    const input = screen.getByRole('searchbox')
    expect(ref.current).toBe(input)
    expect(input).toHaveAttribute('placeholder', 'Where to?')
    expect(input).toHaveAttribute('name', 'q')
  })

  it('places the search icon at top-3 in md and top-2.75 in sm', () => {
    const { container, rerender } = renderUi(<SearchInput />)
    expect(container.querySelector('svg')).toHaveClass('left-4', 'top-3')
    rerender(<I18nextProvider i18n={i18n}><SearchInput size="sm" /></I18nextProvider>)
    const icon = container.querySelector('svg')
    expect(icon).toHaveClass('left-3.5', 'top-2.75')
    expect(icon).not.toHaveClass('top-3')
  })

  it('is 40px high with size="sm" and 44px by default', () => {
    const { rerender } = renderUi(<SearchInput />)
    expect(screen.getByRole('searchbox')).toHaveClass('h-11')
    rerender(<I18nextProvider i18n={i18n}><SearchInput size="sm" /></I18nextProvider>)
    expect(screen.getByRole('searchbox')).toHaveClass('h-10')
    expect(screen.getByRole('searchbox')).not.toHaveClass('h-11')
  })
})
