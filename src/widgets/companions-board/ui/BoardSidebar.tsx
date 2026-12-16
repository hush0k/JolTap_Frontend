import { useTranslation } from 'react-i18next'
import { RequestStatusTag, formatTripDates, useMyRequests, usePopularDestinations } from '@/entities/companion-trip'

// "My requests" and "Popular destinations" cards
export function BoardSidebar({ onPickDestination }: { onPickDestination: (destination: string) => void }) {
  const { t, i18n } = useTranslation('companionsBoard')
  const requests = useMyRequests(0).data?.content.slice(0, 3) ?? []
  const popular = usePopularDestinations(5).data ?? []

  return (
    <div className="flex flex-col gap-4">
      <section className="flex flex-col gap-3 rounded-md bg-card p-5 shadow-card">
        <h2 className="text-button-lg text-ink">{t('companionsBoard.tabRequests')}</h2>
        {requests.length === 0 ? (
          <p className="text-body-sm text-ink-muted">{t('companionsBoard.noRequests')}</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {requests.map((request) => (
              <li key={request.id} className="flex flex-col gap-1">
                <span className="text-body-sm font-semibold text-ink">{request.destination}</span>
                <span className="flex items-center gap-2 text-counter text-ink-muted">
                  <RequestStatusTag status={request.status} />
                  {request.startDate && request.endDate && (
                    <span className="font-mono">{formatTripDates(request.startDate, request.endDate, i18n.language)}</span>
                  )}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="flex flex-col gap-3 rounded-md bg-card p-5 shadow-card">
        <h2 className="text-button-lg text-ink">{t('companionsBoard.popular')}</h2>
        <ol className="flex flex-col gap-2">
          {popular.map((item, index) => (
            <li key={item.destination}>
              <button type="button" onClick={() => onPickDestination(item.destination)} className="flex w-full items-center gap-3 rounded-md py-1 text-left hover:bg-surface-soft">
                <span className="w-4 font-mono text-counter text-ink-muted">{index + 1}</span>
                <span className="min-w-0 flex-1 truncate text-body-sm text-ink">{item.destination}</span>
                <span className="font-mono text-counter text-ink-muted">{t('companionsBoard.adsCount', { count: item.count })}</span>
              </button>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
