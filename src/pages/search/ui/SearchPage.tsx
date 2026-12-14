import { useTranslation } from 'react-i18next'
import { MobileSearch } from '@/features/search'
import { InDevelopment } from '@/widgets/in-development'
import { ExploreGrid } from '@/widgets/search-explore'

// Mobile: search field, recent, recommended and the explore mosaic. Desktop searches from the header, the page is a placeholder
export function SearchPage() {
  const { t } = useTranslation('searchPage')
  return (
    <>
      <div className="lg:hidden">
        <MobileSearch>
          <ExploreGrid />
        </MobileSearch>
      </div>
      <div className="hidden lg:block">
        <InDevelopment title={t('searchPage.title')} />
      </div>
    </>
  )
}
