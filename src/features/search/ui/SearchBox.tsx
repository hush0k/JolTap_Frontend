import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { displayNameOf } from '@/entities/user'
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
  // NOT IN BACKEND YET: POST /api/followers is not wired, the toggle is local like in the home sidebar
  const [followed, setFollowed] = useState<ReadonlySet<string>>(new Set())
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

  const toggleFollow = (id: string) =>
    setFollowed((prev) => {
      const next = new Set(prev)
      if (!next.delete(id)) next.add(id)
      return next
    })

  const selectPerson = (person: SearchPerson) => {
    recent.add({ id: person.id, name: displayNameOf(person), avatarUrl: person.avatarUrl })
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
          followed={followed}
          onToggleFollow={toggleFollow}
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
