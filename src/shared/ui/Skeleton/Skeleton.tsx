export type SkeletonProps = {
    // Tailwind size classes, e.g. "h-4 w-32"
    className?: string
    circle?: boolean
}

export function Skeleton({ className = "h-4 w-full", circle = false }: SkeletonProps) {
    return (
        <span
            aria-hidden
            className={`block animate-pulse bg-surface-soft motion-reduce:animate-none ${circle ? "rounded-pill" : "rounded-sm"} ${className}`}
        />
    )
}
