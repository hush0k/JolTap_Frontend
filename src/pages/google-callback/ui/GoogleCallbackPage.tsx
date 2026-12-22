import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router'
import { finishGoogleSignIn, LoginErrorAlert, type LoginErrorKind } from '@/features/auth'

// Google brings the visitor back here with an ID token in the URL fragment
export function GoogleCallbackPage() {
  const { t } = useTranslation('auth')
  const navigate = useNavigate()
  const [error, setError] = useState<LoginErrorKind | null>(null)
  // The effect runs twice in dev (StrictMode); the sign-in must run once
  const started = useRef(false)

  useEffect(() => {
    if (started.current) return
    started.current = true
    const hash = window.location.hash
    // The token must not stay in the address bar or the history
    window.history.replaceState(null, '', window.location.pathname)
    finishGoogleSignIn(hash)
      .then((returnTo) => navigate(returnTo, { replace: true }))
      .catch((e: unknown) => {
        const kind = (e as { kind?: string }).kind
        if (kind === 'cancelled') return navigate('/login', { replace: true })
        setError(kind === 'network' ? 'network' : 'google')
      })
  }, [navigate])

  if (!error) return <p role="status" className="p-6 text-body text-ink-muted">{t('googleCallback')}</p>
  return (
    <main className="mx-auto flex max-w-md flex-col gap-4 p-6">
      <LoginErrorAlert kind={error} />
      <Link to="/login" replace className="text-body font-semibold text-active-ink">{t('backToLogin')}</Link>
    </main>
  )
}
