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

const base = "relative inline-flex shrink-0 items-center justify-center rounded-field cursor-pointer transition active:scale-95 motion-reduce:active:scale-100 motion-reduce:transition-none disabled:cursor-not-allowed disabled:active:scale-100"

const variants: Record<Variant, string> = {
    primary: "bg-primary text-on-primary hover:bg-primary/90 disabled:bg-disabled-bg disabled:text-disabled-ink disabled:hover:bg-disabled-bg",
    outline: "border border-border-strong bg-transparent text-ink hover:bg-surface-soft disabled:bg-disabled-bg disabled:text-disabled-ink disabled:hover:bg-disabled-bg",
    text:    "bg-transparent text-ink hover:bg-surface-soft disabled:bg-transparent disabled:text-disabled-ink disabled:hover:bg-transparent",
};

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
            className={`${base} ${sizes[size]} ${variants[variant]} ${className}`}
        >
            {loading ? (
                <Loader2 aria-hidden="true" data-testid="icon-button-spinner" className={`${iconSizes[size]} shrink-0 motion-safe:animate-spin`} />
            ) : (
                <Icon aria-hidden="true" className={`${iconSizes[size]} shrink-0`} />
            )}
        </button>
    );
}
