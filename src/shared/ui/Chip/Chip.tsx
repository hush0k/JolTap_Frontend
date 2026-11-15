import type { ButtonHTMLAttributes } from "react";

export type ChipProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "type"> & {
    selected?: boolean
}

// Visual height 34 inside a 44px hit area (before:)
export function Chip({ selected = false, className = "", children, disabled, ...props }: ChipProps) {
    return (
        <button
            {...props}
            type={"button"}
            disabled={disabled}
            aria-pressed={selected}
            className={`relative inline-flex h-[34px] items-center gap-1.5 rounded-field border px-4 text-body-sm font-semibold ` +
                `before:absolute before:inset-x-0 before:-inset-y-[5px] before:content-[''] ` +
                `transition-colors motion-reduce:transition-none ` +
                `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring ` +
                (disabled
                    ? "cursor-not-allowed border-hairline bg-disabled-bg text-disabled-ink "
                    : selected
                        ? "cursor-pointer border-active-ink bg-active-bg text-active-ink "
                        : "cursor-pointer border-border-strong bg-card text-ink hover:bg-surface-soft active:bg-active-bg ") +
                className}
        >
            {children}
        </button>
    )
}
