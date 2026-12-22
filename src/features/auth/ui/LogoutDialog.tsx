import { LogOut } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/ui/Button'
import { Modal } from '@/shared/ui/Modal'
import { useSignOut } from '../api/useSignOut'

type LogoutDialogProps = { onClose: () => void }

// Asks before signing out; a bottom sheet on a phone, a centered dialog from md
export function LogoutDialog({ onClose }: LogoutDialogProps) {
  const { t } = useTranslation('auth')
  const signOut = useSignOut()

  return (
    <Modal open onClose={onClose} title={t('logout.title')}>
      <p className="text-body text-ink-muted">{t('logout.text')}</p>
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={onClose}>{t('logout.cancel')}</Button>
        <Button variant="outline" iconLeft={<LogOut aria-hidden size={16} />} onClick={signOut}>{t('logout.confirm')}</Button>
      </div>
    </Modal>
  )
}
