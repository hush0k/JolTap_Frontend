import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { dismissUpload, useUploads } from '@/shared/lib'
import { Toast } from '@/shared/ui/Toast'

// Bottom right on desktop, 5 s, the link leads to the new publication or to the drafts
export function UploadToasts() {
  const { t } = useTranslation('uploadStatus')
  const navigate = useNavigate()
  const task = useUploads().find((item) => item.status !== 'uploading')
  if (!task) return null

  const done = task.status === 'done'
  const message = done
    ? t(`uploadStatus.${task.kind}DoneToast` as const)
    : t(`uploadStatus.${task.kind}Failed${task.draftSaved ? 'Draft' : ''}` as const)
  const target = done ? `/profile?item=${task.kind}-${task.resultId}` : '/create?type=drafts'
  const shows = done || task.draftSaved

  return (
    <Toast
      key={task.id}
      kind={done ? 'ok' : 'bad'}
      message={message}
      duration={5000}
      className="md:left-auto md:right-6 md:mx-0"
      actionLabel={shows ? t(done ? 'uploadStatus.open' : 'uploadStatus.drafts') : undefined}
      onAction={shows ? () => void navigate(target) : undefined}
      onClose={() => dismissUpload(task.id)}
    />
  )
}
