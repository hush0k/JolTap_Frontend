import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { RequestStatusTag, useDecideRequest, useTripRequests } from '@/entities/companion-trip'
import { Alert } from '@/shared/ui/Alert'
import { Avatar } from '@/shared/ui/Avatar'
import { Button } from '@/shared/ui/Button'
import { EmptyState } from '@/shared/ui/EmptyState'
import { Modal } from '@/shared/ui/Modal'
import { useMarkSeen } from '../api/useDecideRequest'

export type TripRequestsModalProps = { tripId: string | null; onClose: () => void }

// The author sees who wants to join, their contact and message, and accepts or declines
export function TripRequestsModal({ tripId, onClose }: TripRequestsModalProps) {
  const { t } = useTranslation('manageTripRequests')
  const requests = useTripRequests(tripId ?? undefined)
  const decide = useDecideRequest()
  const markSeen = useMarkSeen()
  const items = requests.data?.content ?? []
  const unseenIds = items.filter((request) => !request.seen).map((request) => request.id).join(',')

  // Opening the list counts as reading the new requests
  useEffect(() => {
    if (unseenIds) markSeen.mutate(unseenIds.split(','))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unseenIds])

  return (
    <Modal open={tripId !== null} onClose={onClose} title={t('manageTripRequests.title')}>
      <div className="flex max-h-[70dvh] flex-col gap-3 overflow-y-auto">
        {requests.isPending ? (
          <p className="text-body-sm text-ink-muted">{t('manageTripRequests.loading')}</p>
        ) : items.length === 0 ? (
          <EmptyState title={t('manageTripRequests.empty')} />
        ) : (
          <ul className="flex flex-col gap-3">
            {items.map((request) => (
              <li key={request.id} className="flex flex-col gap-2 rounded-md border border-hairline p-3">
                <div className="flex items-center gap-2.5">
                  <Link
                    to={`/users/${encodeURIComponent(request.requester.id)}`}
                    onClick={onClose}
                    className="flex min-w-0 flex-1 items-center gap-2.5 rounded-md"
                  >
                    <Avatar src={request.requester.avatarUrl ?? undefined} alt={request.requester.name} size={40} />
                    <span className="min-w-0 flex-1 truncate text-body-sm font-semibold text-ink">{request.requester.name}</span>
                  </Link>
                  <RequestStatusTag status={request.status} />
                </div>
                <p className="text-body-sm text-ink">
                  <span className="text-ink-muted">{t('manageTripRequests.contact')}: </span>
                  <span className="font-mono">{request.contact}</span>
                </p>
                {request.message && <p className="text-body-sm text-ink">{request.message}</p>}
                {request.status === 'PENDING' && (
                  <div className="flex gap-2">
                    <Button size="sm" fit="fit" disabled={decide.isPending} onClick={() => decide.mutate({ requestId: request.id, decision: 'accept' })}>
                      {t('manageTripRequests.accept')}
                    </Button>
                    <Button size="sm" fit="fit" variant="outline" disabled={decide.isPending} onClick={() => decide.mutate({ requestId: request.id, decision: 'reject' })}>
                      {t('manageTripRequests.reject')}
                    </Button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
        {decide.isError && <Alert title={t('manageTripRequests.failed')} />}
      </div>
    </Modal>
  )
}
