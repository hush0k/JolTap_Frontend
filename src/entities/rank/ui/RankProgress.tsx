import { useTranslation } from 'react-i18next'
import { useRankName } from '@/shared/lib/rankName'
import { ProgressBar } from '@/shared/ui/ProgressBar'
import { RankChip } from '@/shared/ui/RankChip'
import { rankProgress } from '../lib/rankProgress'
import type { RankDto } from '../model/types'

export type RankProgressProps = {
  rank: RankDto
  className?: string
}

export function RankProgress({ rank, className = '' }: RankProgressProps) {
  const { t } = useTranslation('rank')
  const rankName = useRankName()
  const percent = Math.round(rankProgress(rank.xp, rank.nextLevelXp))
  const name = rankName(rank.level)
  const hint =
    rank.nextLevelXp === null
      ? t('rank.maxLevel')
      : t('rank.xpToNext', { xp: Math.max(0, rank.nextLevelXp - rank.xp) })

  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <RankChip level={rank.level} label={name} className="self-start" />
      {/* ProgressBar renders role=progressbar with aria-valuenow/min/max */}
      <ProgressBar value={percent} thick aria-label={t('rank.progressLabel', { name })} />
      <p className="font-mono text-counter text-ink-muted">{hint}</p>
    </div>
  )
}
