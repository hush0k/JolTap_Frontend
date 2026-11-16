import type { ReactNode } from 'react'

// TEMPORARY — delete after review.
// Demo strings on the dev showcase are intentionally plain English (not i18n): the page is dev-only and will be deleted.
export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-lg bg-card p-4 shadow-card md:p-5">
      <h2 className="mb-4 text-lg font-semibold text-ink">{title}</h2>
      <div className="flex flex-col gap-4">{children}</div>
    </section>
  )
}

export function Row({ label, children }: { label?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      {label && <span className="font-mono text-xs uppercase text-ink-muted">{label}</span>}
      <div className="flex flex-wrap items-center gap-3">{children}</div>
    </div>
  )
}
