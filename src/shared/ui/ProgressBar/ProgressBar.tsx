export type ProgressBarProps = {
    value: number
    max?: number
    // Rank variant has a thicker track (10px instead of 6px)
    thick?: boolean
    // Required accessible name, already translated
    "aria-label": string
    className?: string
}

export function ProgressBar({ value, max = 100, thick = false, className = "", "aria-label": ariaLabel }: ProgressBarProps) {
    const safeMax = max > 0 ? max : 100
    const clamped = Math.min(safeMax, Math.max(0, value))
    return (
        <div
            role={"progressbar"}
            aria-label={ariaLabel}
            aria-valuemin={0}
            aria-valuemax={safeMax}
            aria-valuenow={clamped}
            className={`w-full overflow-hidden rounded-pill bg-surface-soft ${thick ? "h-2.5" : "h-1.5"} ${className}`}
        >
            <div className={"h-full rounded-pill bg-primary"} style={{ width: `${(clamped / safeMax) * 100}%` }} />
        </div>
    )
}
