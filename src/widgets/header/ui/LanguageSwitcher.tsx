import { Check, ChevronDown, Globe } from 'lucide-react'
import { type KeyboardEvent, useEffect, useId, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { type Language, supportedLanguages } from '@/shared/config'

export function LanguageSwitcher() {
  const { t, i18n } = useTranslation('header')
  const listId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)

  const current = (supportedLanguages.find((l) => l === i18n.resolvedLanguage) ?? supportedLanguages[0]) as Language
  const labels: Record<Language, string> = {
    ru: t('header.lang.ru'),
    kk: t('header.lang.kk'),
    en: t('header.lang.en'),
  }
  const optionId = (lang: Language) => `${listId}-${lang}`

  const openList = () => {
    setActive(Math.max(0, supportedLanguages.indexOf(current)))
    setOpen(true)
  }

  // Move focus into the listbox when it opens so arrow keys work
  useEffect(() => {
    if (open) listRef.current?.focus()
  }, [open])

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    return () => document.removeEventListener('mousedown', onPointerDown)
  }, [open])

  const close = (restoreFocus: boolean) => {
    setOpen(false)
    if (restoreFocus) buttonRef.current?.focus()
  }

  const select = (lang: Language) => {
    void i18n.changeLanguage(lang)
    close(true)
  }

  const onListKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    const last = supportedLanguages.length - 1
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        setActive((i) => Math.min(i + 1, last))
        break
      case 'ArrowUp':
        event.preventDefault()
        setActive((i) => Math.max(i - 1, 0))
        break
      case 'Home':
        event.preventDefault()
        setActive(0)
        break
      case 'End':
        event.preventDefault()
        setActive(last)
        break
      case 'Enter':
      case ' ':
        event.preventDefault()
        select(supportedLanguages[active])
        break
      case 'Escape':
        event.preventDefault()
        close(true)
        break
      case 'Tab':
        close(false)
        break
    }
  }

  const onButtonKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      openList()
    }
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-label={t('header.language')}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        onClick={() => (open ? close(false) : openList())}
        onKeyDown={onButtonKeyDown}
        className="relative inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-field border border-hairline bg-surface pl-3 pr-2.5 text-button text-ink transition before:absolute before:-inset-0.5 before:content-[''] hover:bg-surface-soft motion-reduce:transition-none"
      >
        <Globe aria-hidden size={18} />
        <span>{current.toUpperCase()}</span>
        <ChevronDown aria-hidden size={16} />
      </button>
      {open && (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          tabIndex={-1}
          aria-label={t('header.language')}
          aria-activedescendant={optionId(supportedLanguages[active])}
          onKeyDown={onListKeyDown}
          className="absolute right-0 top-12 z-30 w-[200px] rounded-md bg-card p-1.5 shadow-raised outline-none"
        >
          {supportedLanguages.map((lang, index) => (
            <li
              key={lang}
              id={optionId(lang)}
              role="option"
              aria-selected={lang === current}
              onMouseEnter={() => setActive(index)}
              onClick={() => select(lang)}
              className={`flex h-10 cursor-pointer items-center justify-between rounded-sm px-3 text-body-sm text-ink ${
                lang === current
                  ? 'bg-active-bg font-semibold text-active-ink'
                  : index === active
                    ? 'bg-surface-soft'
                    : ''
              }`}
            >
              <span>{labels[lang]}</span>
              {lang === current && <Check aria-hidden size={16} />}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
