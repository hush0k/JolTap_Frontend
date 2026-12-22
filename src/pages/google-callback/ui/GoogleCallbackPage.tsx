import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Navigate } from 'react-router'
import { reportGoogleResult } from '@/features/auth'

// Opened by Google inside the sign-in popup: passes the result to the main window and closes
export function GoogleCallbackPage() {
  const { t } = useTranslation('auth')
  // Opened without a popup parent (typed in by hand): nothing to report
  const hasOpener = Boolean(window.opener)

  useEffect(() => {
    if (hasOpener) reportGoogleResult(window.location.hash)
  }, [hasOpener])

  if (!hasOpener) return <Navigate to="/login" replace />
  return <p role="status" className="p-6 text-body text-ink-muted">{t('googleCallback')}</p>
}
