import { useTranslation } from 'react-i18next'
import { Modal } from '@/shared/ui/Modal'

const ROWS = ['route', 'photoPost', 'like', 'monthTop', 'achievements'] as const

export function PointsInfoModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useTranslation('ranksCarousel')
  return (
    <Modal open={open} onClose={onClose} title={t('ranksCarousel.infoTitle')}>
      <ul className="flex flex-col">
        {ROWS.map((row) => (
          <li
            key={row}
            className="flex items-center justify-between gap-3 border-t border-hairline py-3 text-body-sm text-ink"
          >
            <span>{t(`ranksCarousel.earn.${row}`)}</span>
            <span className="shrink-0 font-mono font-medium text-primary">
              {t(`ranksCarousel.earn.${row}Value`)}
            </span>
          </li>
        ))}
      </ul>
    </Modal>
  )
}
