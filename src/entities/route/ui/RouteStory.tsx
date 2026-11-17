import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { needsStoryTruncation, STORY_LIMIT_DESKTOP, STORY_LIMIT_MOBILE, truncateStory } from '../lib/truncateStory'
import { useIsDesktop } from '../lib/useIsDesktop'

export function RouteStory({ story }: { story: string }) {
  const { t } = useTranslation('route')
  const [expanded, setExpanded] = useState(false)
  const limit = useIsDesktop() ? STORY_LIMIT_DESKTOP : STORY_LIMIT_MOBILE
  const truncatable = needsStoryTruncation(story, limit)
  const text = truncatable && !expanded ? truncateStory(story, limit) : story

  return (
    <section className="flex flex-col gap-1.5">
      <h3 className="text-body font-semibold text-ink">{t('route.storyTitle')}</h3>
      <p className="text-body text-ink">
        {text}
        {truncatable && (
          <>
            {' '}
            <button
              type="button"
              aria-expanded={expanded}
              onClick={() => setExpanded((v) => !v)}
              className="rounded-sm font-semibold text-ink-muted"
            >
              {expanded ? t('route.storyLess') : t('route.storyMore')}
            </button>
          </>
        )}
      </p>
    </section>
  )
}
