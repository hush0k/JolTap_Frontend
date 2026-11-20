import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { FEED_TABS } from '@/entities/post'
import type { FeedTab } from '@/entities/post'
import { Tabs } from '@/shared/ui/Tabs'

type FeedTabsProps = {
  tab: FeedTab
  onTabChange: (tab: FeedTab) => void
  // Trailing control, e.g. the filters button
  trailing?: ReactNode
}

const labelKeys = {
  'for-you': 'feed.tabForYou',
  nearby: 'feed.tabNearby',
  friends: 'feed.tabFriends',
} as const

export function FeedTabs({ tab, onTabChange, trailing }: FeedTabsProps) {
  const { t } = useTranslation('feed')
  return (
    <div className="sticky top-14 z-10 flex items-center border-b border-hairline bg-glass pr-1 backdrop-blur-lg lg:top-18">
      <Tabs
        aria-label={t('feed.tabsLabel')}
        className="min-w-0 flex-1"
        items={FEED_TABS.map((value) => ({ value, label: t(labelKeys[value]) }))}
        value={tab}
        onChange={(value) => onTabChange(value as FeedTab)}
      />
      {trailing}
    </div>
  )
}
