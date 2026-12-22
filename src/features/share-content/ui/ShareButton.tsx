import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Share2 } from 'lucide-react'
import { IconButton } from '@/shared/ui/IconButton'
import { Toast } from '@/shared/ui/Toast'
import { copyText } from '../lib/copyText'
import { buildShareUrl, type ShareKind } from '../lib/shareUrl'

type ShareButtonProps = {
  kind: ShareKind
  id: string
  // Set in a profile: the link then opens the author's profile on this publication
  authorId?: string
  className?: string
}

// Copies the link to the publication and tells about it with a toast at the bottom
export function ShareButton({ kind, id, authorId, className = '' }: ShareButtonProps) {
  const { t } = useTranslation('shareContent')
  const [toast, setToast] = useState<{ n: number; result: 'ok' | 'bad' } | null>(null)

  const share = async () => {
    const ok = await copyText(buildShareUrl(kind, id, { authorId }))
    setToast((prev) => ({ n: (prev?.n ?? 0) + 1, result: ok ? 'ok' : 'bad' }))
  }

  return (
    <>
      <IconButton icon={Share2} aria-label={t(`shareContent.${kind}`)} onClick={() => void share()} className={className} />
      {toast && (
        <Toast
          key={toast.n}
          kind={toast.result}
          message={t(toast.result === 'ok' ? 'shareContent.copied' : 'shareContent.failed')}
          onClose={() => setToast(null)}
        />
      )}
    </>
  )
}
