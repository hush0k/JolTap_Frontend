import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Check } from 'lucide-react'
import { RequestStatusTag, useDecideRequest } from '@/entities/companion-trip'
import type { NotificationDto } from '@/entities/notification'
import { useFollow } from '@/entities/user'
import { Button } from '@/shared/ui/Button'

// Inline buttons under a notification: follow back, accept / decline a trip request
export function NotificationActions({ item, onDone }: { item: NotificationDto; onDone: () => void }) {
  const { t } = useTranslation('notificationsList')
  const { isFollowing, follow, isReady } = useFollow()
  const decide = useDecideRequest()
  const [decision, setDecision] = useState<'ACCEPTED' | 'REJECTED' | null>(null)

  if (item.type === 'FOLLOW' && item.actor) {
    const actorId = item.actor.id
    return isFollowing(actorId) ? (
      <Button size="sm" fit="fit" variant="outline" disabled iconLeft={<Check aria-hidden size={16} />}>
        {t('notificationsList.following')}
      </Button>
    ) : (
      <Button size="sm" fit="fit" disabled={!isReady} onClick={() => follow(actorId)}>
        {t('notificationsList.followBack')}
      </Button>
    )
  }

  if (item.type === 'JOIN_REQUEST' && item.refId) {
    const settled = decision ?? (item.requestStatus && item.requestStatus !== 'PENDING' ? item.requestStatus : null)
    if (settled) return <RequestStatusTag status={settled} />
    const requestId = item.refId
    const run = (value: 'accept' | 'reject') =>
      decide.mutate(
        { requestId, decision: value },
        { onSuccess: () => { setDecision(value === 'accept' ? 'ACCEPTED' : 'REJECTED'); onDone() } },
      )
    return (
      <div className="flex gap-2">
        <Button size="sm" fit="fit" disabled={decide.isPending} onClick={() => run('accept')}>{t('notificationsList.accept')}</Button>
        <Button size="sm" fit="fit" variant="outline" disabled={decide.isPending} onClick={() => run('reject')}>{t('notificationsList.reject')}</Button>
      </div>
    )
  }
  return null
}
