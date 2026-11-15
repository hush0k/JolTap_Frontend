import type { ButtonHTMLAttributes } from "react";
import { Loader2 } from "lucide-react";
import type { LucideIcon } from "lucide-react";

type Variant = "primary" | "outline" | "text";
type Size = "sm" | "md";

export type IconButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "aria-label"> & {
    icon: LucideIcon;
    "aria-label": string;
    variant?: Variant;
    size?: Size;
    loading?: boolean;
}

const base = "relative inline-flex shrink-0 items-center justify-center rounded-field transition motion-reduce:transition-none"

const variants: Record<Variant, { color: string; hover: string; disabled: string }> = {
    primary: { color: "bg-primary text-on-primary", hover: "hover:bg-primary/90", disabled: "bg-disabled-bg text-disabled-ink" },
    outline: { color: "border border-border-strong bg-transparent text-ink", hover: "hover:bg-surface-soft", disabled: "border border-border-strong bg-disabled-bg text-disabled-ink" },
    text:    { color: "bg-transparent text-ink", hover: "hover:bg-surface-soft", disabled: "bg-transparent text-disabled-ink" },
};

function stateClasses(variant: Variant, disabled: boolean, loading: boolean) {
    const v = variants[variant]
    if (disabled) return `cursor-not-allowed ${v.disabled}`
    if (loading) return `cursor-wait ${v.color}`
    return `cursor-pointer active:scale-95 motion-reduce:active:scale-100 ${v.color} ${v.hover}`
}

const sizes: Record<Size, string> = {
    // Visually 36px, hit area expanded to 44px
    sm: "size-9 before:absolute before:-inset-1 before:content-['']",
    md: "size-11",
};

const iconSizes: Record<Size, string> = {
    sm: "size-4",
    md: "size-5",
};

export function IconButton({
    icon: Icon,
    className = "",
    variant = "text",
    size = "md",
    type = "button",
    loading = false,
    disabled,
    ...props
}: IconButtonProps) {
    return (
        <button
            {...props}
            type={type}
            disabled={disabled || loading}
            aria-busy={loading || undefined}
            className={`${base} ${sizes[size]} ${stateClasses(variant, !!disabled, loading)} ${className}`}
        >
            {loading ? (
                <Loader2 aria-hidden="true" data-testid="icon-button-spinner" className={`${iconSizes[size]} shrink-0 motion-safe:animate-spin`} />
            ) : (
                <Icon aria-hidden="true" className={`${iconSizes[size]} shrink-0`} />
            )}
        </button>
    );
}
