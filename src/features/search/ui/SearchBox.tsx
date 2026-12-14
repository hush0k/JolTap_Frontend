import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { displayNameOf, useFollow } from '@/entities/user'
import { SearchInput } from '@/shared/ui/SearchInput'
import { useSearch, useSuggestedPeople } from '../api/useSearch'
import type { RecentPerson, SearchPerson } from '../model/types'
import { useRecentSearches } from '../model/useRecentSearches'
import { SearchDropdown } from './SearchDropdown'

// Header search: the field plus a dropdown with recent searches, suggestions and grouped results
export function SearchBox() {
  const { t } = useTranslation('search')
  const navigate = useNavigate()
  const rootRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const follow = useFollow()
  const recent = useRecentSearches()
  const results = useSearch(query)
  const suggested = useSuggestedPeople()

  useEffect(() => {
    if (!open) return
    const closeOutside = (event: Event) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('focusin', closeOutside)
    return () => {
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('focusin', closeOutside)
    }
  }, [open])

  const trimmed = query.trim()
  const close = () => setOpen(false)
  const go = (to: string) => {
    close()
    void navigate(to)
  }

  const selectPerson = (person: SearchPerson) => {
    recent.add({ id: person.id, name: displayNameOf(person), avatarUrl: person.avatarUrl, username: person.username })
    go(`/users/${person.id}`)
  }

  const pickRecent = (person: RecentPerson) => {
    setQuery(person.name)
    inputRef.current?.focus()
  }

  return (
    <div
      ref={rootRef}
      role="search"
      className="relative w-65"
      onKeyDown={(event) => {
        if (event.key === 'Escape') setOpen(false)
      }}
    >
      <SearchInput
        ref={inputRef}
        size="sm"
        name="q"
        label={t('search.label')}
        placeholder={t('search.placeholder')}
        value={query}
        onFocus={() => setOpen(true)}
        onChange={(event) => {
          setQuery(event.target.value)
          setOpen(true)
        }}
      />
      {open && (
        <SearchDropdown
          query={trimmed}
          results={results}
          suggested={suggested}
          recent={{ items: recent.items, onPick: pickRecent, onRemove: recent.remove, onClear: recent.clear }}
          follow={follow}
          onSelectPerson={selectPerson}
          onSelectRoute={(route) => go(`/routes/${route.id}`)}
          onSelectPlace={(place) => go(`/routes?country=${place.id}`)}
          onClearQuery={() => {
            setQuery('')
            inputRef.current?.focus()
          }}
        />
      )}
    </div>
  )
}
