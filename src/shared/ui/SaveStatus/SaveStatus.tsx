import type { AutosaveStatus } from '@/shared/lib'

type SaveStatusProps = {
  status: AutosaveStatus
  labels: Record<Exclude<AutosaveStatus, 'idle'>, string>
}

// Quiet line under a form: whether the draft is being saved, saved or failed
export function SaveStatus({ status, labels }: SaveStatusProps) {
  return (
    <p role="status" aria-live="polite" className={`min-h-5 text-body-sm ${status === 'error' ? 'text-danger' : 'text-ink-muted'}`}>
      {status === 'idle' ? '' : labels[status]}
    </p>
  )
}
