import { useTranslation } from 'react-i18next'
import { Tag } from '@/shared/ui/Tag'
import type { RequestStatus } from '../model/types'

const tones = { PENDING: 'neutral', ACCEPTED: 'ok', REJECTED: 'danger' } as const

export function RequestStatusTag({ status }: { status: RequestStatus }) {
  const { t } = useTranslation('companionTrip')
  return <Tag tone={tones[status]}>{t(`companionTrip.status.${status}`)}</Tag>
}
