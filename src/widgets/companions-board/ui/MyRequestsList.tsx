import { useTranslation } from 'react-i18next'
import { RequestStatusTag, formatTripDates, useMyRequests } from '@/entities/companion-trip'
import { EmptyState } from '@/shared/ui/EmptyState'
import { Skeleton } from '@/shared/ui/Skeleton'

// Requests the current user has sent, with the author's decision
export function MyRequestsList({ page }: { page: number }) {
  const { t, i18n } = useTranslation('companionsBoard')
  const requests = useMyRequests(page)
  if (requests.isPending) return <Skeleton className="h-24 rounded-md" />
  const items = requests.data?.content ?? []
  if (items.length === 0) return <EmptyState title={t('companionsBoard.noRequests')} />
  return (
    <ul className="-mx-4 flex flex-col gap-3 lg:mx-0">
      {items.map((request) => (
        <li key={request.id} className="flex flex-col gap-2 rounded-none bg-card p-4 lg:rounded-md lg:shadow-card">
          <div className="flex items-center justify-between gap-2">
            <h3 className="min-w-0 truncate text-section-title font-semibold text-ink">{request.destination}</h3>
            <RequestStatusTag status={request.status} />
          </div>
          {request.startDate && request.endDate && (
            <p className="font-mono text-body-sm text-ink">{formatTripDates(request.startDate, request.endDate, i18n.language)}</p>
          )}
          <p className="text-body-sm text-ink-muted">
            {t('companionsBoard.yourContact')}: <span className="font-mono text-ink">{request.contact}</span>
          </p>
        </li>
      ))}
    </ul>
  )
}
