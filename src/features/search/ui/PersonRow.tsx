import { Check, Plus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { displayNameOf } from '@/entities/user'
import { useRankName } from '@/shared/lib/rankName'
import { RankChip } from '@/shared/ui/RankChip'
import type { SearchPerson } from '../model/types'
import { HighlightMatch } from './HighlightMatch'
import { PersonAvatar } from './PersonAvatar'

export type PersonRowProps = {
  person: SearchPerson
  // Highlighted part of the name and nickname; empty for suggestions
  term?: string
  follow: { isFollowing: (id: string) => boolean; follow: (id: string) => void; isReady: boolean }
  onSelect: (person: SearchPerson) => void
  // Circle avatar (mobile mockup) instead of the rounded square
  round?: boolean
}

export function PersonRow({ person, term = '', follow, onSelect, round = false }: PersonRowProps) {
  const { t } = useTranslation('search')
  const rankName = useRankName()
  const name = displayNameOf(person)
  const followed = follow.isFollowing(person.id)
  return (
    <li className="flex items-center gap-2 rounded-md hover:bg-surface-soft">
      <button
        type="button"
        onClick={() => onSelect(person)}
        className="flex min-h-14 min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-left focus-visible:outline-2 focus-visible:outline-focus-ring"
      >
        <PersonAvatar name={name} src={person.avatarUrl} className={`size-12 text-base ${round ? 'rounded-full' : 'rounded-field'}`} />
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span className="truncate text-button-lg text-ink">
              <HighlightMatch text={name} term={term} />
            </span>
            {person.rank && <RankChip level={person.rank.level} label={rankName(person.rank.level)} size="xs" className="shrink-0" />}
          </span>
          <span className="block truncate text-body-sm text-ink-muted">
            @<HighlightMatch text={person.username} term={term} />
          </span>
        </span>
      </button>
      <button
        type="button"
        disabled={followed || !follow.isReady}
        onClick={() => follow.follow(person.id)}
        className="mr-2 inline-flex h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-field px-2 text-button text-active-ink disabled:cursor-default focus-visible:outline-2 focus-visible:outline-focus-ring"
      >
        {followed ? <Check aria-hidden size={16} /> : <Plus aria-hidden size={16} />}
        {followed ? t('search.following') : t('search.follow')}
      </button>
    </li>
  )
}
