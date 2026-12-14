import { Clock, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { RecentPerson } from '../model/types'
import { PersonAvatar } from './PersonAvatar'

type MobileRecentProps = { items: RecentPerson[]; onPick: (person: RecentPerson) => void; onRemove: (id: string) => void; onClear: () => void }

// "Recent" on the mobile search screen: a horizontal strip of people, or a hint when empty
export function MobileRecent({ items, onPick, onRemove, onClear }: MobileRecentProps) {
  const { t } = useTranslation('search')
  return (
    <section aria-labelledby="search-recent" className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <h2 id="search-recent" className="text-section-title text-ink">
          {t('search.recent')}
        </h2>
        {items.length > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="-mr-2 h-11 cursor-pointer rounded-field px-2 text-button text-active-ink focus-visible:outline-2 focus-visible:outline-focus-ring"
          >
            {t('search.clearRecent')}
          </button>
        )}
      </div>
      {items.length === 0 ? (
        <div className="flex items-center gap-3 rounded-md bg-surface-soft p-4">
          <Clock aria-hidden size={20} className="shrink-0 text-ink-muted" />
          <div>
            <p className="text-button-lg text-ink">{t('search.noRecentTitle')}</p>
            <p className="text-body-sm text-ink-muted">{t('search.noRecentText')}</p>
          </div>
        </div>
      ) : (
        <ul className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
          {items.map((person) => (
            <li key={person.id} className="flex shrink-0 items-center rounded-md bg-surface-soft">
              <button
                type="button"
                onClick={() => onPick(person)}
                className="flex min-h-14 min-w-0 cursor-pointer items-center gap-3 rounded-md py-2 pl-3 pr-1 text-left focus-visible:outline-2 focus-visible:outline-focus-ring"
              >
                <PersonAvatar name={person.name} src={person.avatarUrl} className="size-12 rounded-full text-base" />
                <span className="min-w-0">
                  <span className="block max-w-32 truncate text-button-lg text-ink">{person.name}</span>
                  {person.username && <span className="block max-w-32 truncate text-body-sm text-ink-muted">@{person.username}</span>}
                </span>
              </button>
              <button
                type="button"
                aria-label={t('search.removeRecent', { name: person.name })}
                onClick={() => onRemove(person.id)}
                className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-md text-ink-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-focus-ring"
              >
                <X aria-hidden size={18} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
