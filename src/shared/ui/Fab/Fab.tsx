import type { ButtonHTMLAttributes } from "react";
import { Loader2 } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { buttonStateClasses } from "@/shared/lib";
import type { StateStyle } from "@/shared/lib";

type Size = "md" | "lg";

export type FabProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "aria-label"> & {
    icon: LucideIcon;
    "aria-label": string;
    size?: Size;
    loading?: boolean;
}

// No positioning here: the consumer places the Fab via className.
const base = "inline-flex shrink-0 items-center justify-center rounded-field transition motion-reduce:transition-none"

const fabStyle: StateStyle = {
    color: "bg-accent text-on-accent shadow-fab",
    hover: "hover:bg-accent/90",
    disabled: "bg-disabled-bg text-disabled-ink",
}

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
            className={`${base} ${sizes[size]} ${buttonStateClasses(fabStyle, !!disabled, loading)} ${className}`}
        >
            {loading ? (
                <Loader2 aria-hidden="true" className="size-6 shrink-0 motion-safe:animate-spin" />
            ) : (
                <Icon aria-hidden="true" className="size-6 shrink-0" />
            )}
        </button>
    );
}
