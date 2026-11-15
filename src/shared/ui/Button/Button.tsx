import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Loader2 } from "lucide-react";

type Variant = "primary" | "outline" | "text";
type Fit = "full" | "fit";
type Size = "sm" | "md" | "lg";

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: Variant;
    fit?: Fit;
    size?: Size;
    loading?: boolean;
    iconLeft?: ReactNode;
    iconRight?: ReactNode;
}

const base = "inline-flex items-center justify-center gap-2 rounded-field font-semibold transition"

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
    sm: "relative h-9 px-3 text-button before:absolute before:-inset-y-1 before:inset-x-0 before:content-['']",
    md: "h-12 px-4 text-button",
    lg: "h-12 px-6 text-button-lg",
};

const fits: Record<Fit, string> = {
    fit: "w-fit",
    full: "w-full"
}

export function Button({
       className = "",
       variant = "primary",
       fit = "fit",
       type = "button",
       size = "md",
       loading = false,
       disabled,
       iconLeft,
       iconRight,
       children,
       ...props
}: ButtonProps) {
    return (
        <button
            {...props}
            type={type}
            disabled={disabled || loading}
            aria-busy={loading || undefined}
            className={`${base} ${sizes[size]} ${fits[fit]} ${stateClasses(variant, !!disabled, loading)} ${className}`}
        >
            {loading ? (
                <Loader2 aria-hidden="true" className="size-4 shrink-0 motion-safe:animate-spin" />
            ) : (
                iconLeft
            )}
            {children}
            {iconRight}
        </button>
    );
}
