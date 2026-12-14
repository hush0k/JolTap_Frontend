import { useTranslation } from 'react-i18next'
import { Stat } from './TravelCard'

type CommunityCardProps = { followers: number; following: number; likes?: number }

// Followers and following come from the backend; likes received are mock-only for now
export function CommunityCard({ followers, following, likes }: CommunityCardProps) {
  const { t, i18n } = useTranslation('profileOverview')
  const number = new Intl.NumberFormat(i18n.language)
  const compact = new Intl.NumberFormat(i18n.language, { notation: 'compact', maximumFractionDigits: 1 })
  return (
    <section aria-labelledby="overview-community" className="flex flex-col gap-4 rounded-lg bg-card p-5">
      <h2 id="overview-community" className="text-caption uppercase tracking-widest text-ink-muted">
        {t('profileOverview.communityTitle')}
      </h2>
      <div className="grid grid-cols-3 divide-x divide-hairline">
        <Stat value={number.format(followers)} label={t('profileOverview.followers')} />
        <div className="pl-4"><Stat value={number.format(following)} label={t('profileOverview.following')} /></div>
        {likes !== undefined && <div className="pl-4"><Stat value={compact.format(likes)} label={t('profileOverview.likes')} /></div>}
      </div>
    </section>
  )
}
