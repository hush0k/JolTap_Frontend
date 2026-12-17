import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { dismissUpload, retryUpload, useUploads, type UploadKind } from '@/shared/lib'
import { Toast } from '@/shared/ui/Toast'

// Only a post or a route keeps a draft after a failure
const failedKey = (kind: UploadKind, draftSaved?: boolean) =>
  kind === 'trip' ? 'uploadStatus.tripFailed' : (`uploadStatus.${kind}Failed${draftSaved ? 'Draft' : ''}` as const)

// Bottom right on desktop; the action opens the new publication or retries a failed upload
export function UploadToasts() {
  const { t } = useTranslation('uploadStatus')
  const navigate = useNavigate()
  const task = useUploads().find((item) => item.status !== 'uploading')
  if (!task) return null

  const done = task.status === 'done'
  const message = done
    ? t(`uploadStatus.${task.kind}DoneToast` as const)
    : t(failedKey(task.kind, task.draftSaved))
  const target = task.kind === 'trip' ? '/companions' : `/profile?item=${task.kind}-${task.resultId}`
  return (
    <Toast
      key={task.id}
      kind={done ? 'ok' : 'bad'}
      message={message}
      duration={done ? 5000 : 10000}
      className="md:left-auto md:right-6 md:mx-0"
      actionLabel={t(done ? 'uploadStatus.open' : 'uploadStatus.retry')}
      // A failed upload can be sent again; dismissing is ignored for a task that was just retried
      onAction={() => (done ? void navigate(target) : retryUpload(task.id))}
      onClose={() => dismissUpload(task.id)}
    />
  )
}
