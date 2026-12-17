import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { CircleCheck, LoaderCircle } from 'lucide-react'
import { useUploads } from '@/shared/lib'

// How long the green check stays after the upload finished
const DONE_VISIBLE_MS = 3000

// Thin strip under the feed tabs: shows the upload in the background while the user keeps scrolling
export function UploadBar() {
  const { t } = useTranslation('uploadStatus')
  const tasks = useUploads()
  const [now, setNow] = useState(() => Date.now())

  const task =
    tasks.find((item) => item.status === 'uploading') ??
    tasks.find((item) => item.status === 'done' && now - (item.finishedAt ?? 0) < DONE_VISIBLE_MS)

  const finishedAt = task?.status === 'done' ? task.finishedAt : undefined
  useEffect(() => {
    if (!finishedAt) return
    const id = window.setTimeout(() => setNow(Date.now()), DONE_VISIBLE_MS)
    return () => window.clearTimeout(id)
  }, [finishedAt])

  if (!task) return null
  const done = task.status === 'done'
  const label = t(`uploadStatus.${task.kind}${done ? 'Done' : 'Uploading'}` as const)

  return (
    <div role="status" className="relative flex items-center gap-2 overflow-hidden border-b border-hairline bg-active-bg px-4 py-2 text-body-sm text-active-ink">
      {done ? (
        <CircleCheck aria-hidden className="size-4 shrink-0 animate-check-pop text-success motion-reduce:animate-none" />
      ) : (
        <LoaderCircle aria-hidden className="size-4 shrink-0 animate-spin motion-reduce:animate-none" />
      )}
      <span className="font-semibold">{label}</span>
      {!done && (
        <span aria-hidden className="absolute inset-x-0 bottom-0 h-0.5 overflow-hidden">
          <span className="block h-full w-1/3 animate-upload-run bg-current motion-reduce:animate-none" />
        </span>
      )}
    </div>
  )
}
