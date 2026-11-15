import type { ButtonHTMLAttributes } from "react";
import { Loader2 } from "lucide-react";
import type { LucideIcon } from "lucide-react";

type Size = "md" | "lg";

export type FabProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "aria-label"> & {
    icon: LucideIcon;
    "aria-label": string;
    size?: Size;
    loading?: boolean;
}

// No positioning here: the consumer places the Fab via className.
const base = "inline-flex shrink-0 items-center justify-center rounded-field bg-accent text-on-accent shadow-fab cursor-pointer transition hover:bg-accent/90 active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100 disabled:cursor-not-allowed disabled:bg-disabled-bg disabled:text-disabled-ink disabled:shadow-none disabled:hover:bg-disabled-bg disabled:active:scale-100"

const sizes: Record<Size, string> = {
    md: "size-12",
    lg: "size-14",
};

export function Fab({
    icon: Icon,
    className = "",
    size = "md",
    type = "button",
    loading = false,
    disabled,
    ...props
}: FabProps) {
    return (
        <button
            {...props}
            type={type}
            disabled={disabled || loading}
            aria-busy={loading || undefined}
            className={`${base} ${sizes[size]} ${className}`}
        >
            {loading ? (
                <Loader2 aria-hidden="true" className="size-6 shrink-0 motion-safe:animate-spin" />
            ) : (
                <Icon aria-hidden="true" className="size-6 shrink-0" />
            )}
        </button>
    );
}
