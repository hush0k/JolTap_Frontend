import { useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { displayNameOf, useFollow } from '@/entities/user'
import { SearchInput } from '@/shared/ui/SearchInput'
import { useSearch, useSuggestedPeople } from '../api/useSearch'
import type { RecentPerson, SearchPerson } from '../model/types'
import { useRecentSearches } from '../model/useRecentSearches'
import { MobileRecent } from './MobileRecent'
import { MobileResults } from './MobileResults'
import { PersonRow } from './PersonRow'

const COLUMN_SIZE = 2

function chunk<T>(items: T[], size: number): T[][] {
  return Array.from({ length: Math.ceil(items.length / size) }, (_, i) => items.slice(i * size, (i + 1) * size))
}

// Mobile search screen. With an empty field: recent, recommended people and `children` (the explore mosaic)
export function MobileSearch({ children }: { children?: ReactNode }) {
  const { t } = useTranslation('search')
  const navigate = useNavigate()
  const inputRef = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const [focused, setFocused] = useState(false)
  const follow = useFollow()
  const recent = useRecentSearches()
  const results = useSearch(query)
  const suggested = useSuggestedPeople()

  const trimmed = query.trim()
  const selectPerson = (person: SearchPerson) => {
    recent.add({ id: person.id, name: displayNameOf(person), avatarUrl: person.avatarUrl, username: person.username })
    void navigate(`/users/${person.id}`)
  }
  const pickRecent = (person: RecentPerson) => {
    setQuery(person.name)
    inputRef.current?.focus()
  }
  const clearQuery = () => {
    setQuery('')
    inputRef.current?.focus()
  }
  const cancel = () => {
    setQuery('')
    inputRef.current?.blur()
    setFocused(false)
  }

  return (
    <div role="search" className="flex flex-col gap-4 pt-3">
      <div className="flex items-center gap-2 px-4">
        <SearchInput
          ref={inputRef}
          name="q"
          label={t('search.label')}
          placeholder={t('search.placeholder')}
          value={query}
          onFocus={() => setFocused(true)}
          onChange={(event) => setQuery(event.target.value)}
        />
        {(focused || query) && (
          <button
            type="button"
            onClick={cancel}
            className="h-11 shrink-0 cursor-pointer rounded-field px-1 text-button-lg text-active-ink focus-visible:outline-2 focus-visible:outline-focus-ring"
          >
            {t('search.cancel')}
          </button>
        )}
      </div>

      {trimmed ? (
        <div className="px-4">
          <MobileResults
            query={trimmed}
            term={results.term}
            isPending={results.isPending}
            isError={results.isError}
            data={results.data}
            follow={follow}
            onSelectPerson={selectPerson}
            onSelectRoute={(route) => void navigate(`/routes/${route.id}`)}
            onSelectPlace={(place) => void navigate(`/routes?country=${place.id}`)}
            onClearQuery={clearQuery}
          />
        </div>
      ) : (
        <>
          <div className="px-4">
            <MobileRecent items={recent.items} onPick={pickRecent} onRemove={recent.remove} onClear={recent.clear} />
          </div>
          {suggested.data && suggested.data.length > 0 && (
            <section aria-labelledby="search-recommended" className="flex flex-col gap-1">
              <h2 id="search-recommended" className="px-4 text-section-title text-ink">
                {t('search.recommended')}
              </h2>
              <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 scroll-px-4">
                {chunk(suggested.data, COLUMN_SIZE).map((column, i) => (
                  <ul key={i} className="flex w-[calc(100%-3rem)] shrink-0 snap-start flex-col">
                    {column.map((person) => (
                      <PersonRow key={person.id} person={person} follow={follow} onSelect={selectPerson} round />
                    ))}
                  </ul>
                ))}
              </div>
            </section>
          )}
          {children}
        </>
      )}
    </div>
  )
}
