import type { HTMLAttributes } from "react";

export type CounterBadgeProps = Omit<HTMLAttributes<HTMLSpanElement>, "children"> & {
    count: number
    max?: number
}

export function CounterBadge({ count, max = 99, className = "", ...props }: CounterBadgeProps) {
    if (count <= 0) return null
    return (
        <span
            {...props}
            className={`inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-pill bg-accent px-1 text-caption text-on-accent ${className}`}
        >
            {count > max ? `${max}+` : count}
        </span>
    )
}
