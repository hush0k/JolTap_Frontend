import type { ButtonHTMLAttributes } from "react";
import { Check } from "lucide-react";

export type ChipProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "type"> & {
    selected?: boolean
}

// Filter chip: 44px pill, a leading check mark when selected (colour is not the only signal)
export function Chip({ selected = false, className = "", children, disabled, ...props }: ChipProps) {
    return (
        <button
            {...props}
            type={"button"}
            disabled={disabled}
            aria-pressed={selected}
            className={`inline-flex h-11 items-center gap-2 rounded-pill border px-4 text-body ` +
                `transition-[background-color,transform] motion-reduce:transition-none ` +
                `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring ` +
                (disabled
                    ? "cursor-not-allowed border-hairline bg-disabled-bg text-disabled-ink font-medium "
                    : selected
                        ? "cursor-pointer border-primary bg-active-bg font-semibold text-active-ink active:scale-[.97] "
                        : "cursor-pointer border-border-strong bg-card font-medium text-ink hover:bg-surface-soft " +
                          "active:scale-[.97] active:border-primary active:bg-active-bg ") +
                className}
        >
            {selected && <Check aria-hidden size={16} strokeWidth={2.4} />}
            {children}
        </button>
    )
}
