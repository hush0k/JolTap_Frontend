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

const base = "inline-flex cursor-pointer items-center justify-center gap-2 rounded-field font-semibold transition active:scale-95 motion-reduce:active:scale-100 disabled:cursor-not-allowed disabled:active:scale-100"

const variants: Record<Variant, string> = {
    primary: "bg-primary text-on-primary hover:bg-primary/90 disabled:bg-disabled-bg disabled:text-disabled-ink disabled:hover:bg-disabled-bg",
    outline: "border border-border-strong bg-transparent text-ink hover:bg-surface-soft disabled:bg-disabled-bg disabled:text-disabled-ink disabled:hover:bg-disabled-bg",
    text:    "bg-transparent text-ink hover:bg-surface-soft disabled:bg-transparent disabled:text-disabled-ink disabled:hover:bg-transparent",
};

const sizes: Record<Size, string> = {
    // Visually 36px, hit area expanded to 44px
    sm: "relative h-9 px-3 text-button before:absolute before:-inset-y-1 before:inset-x-0 before:content-['']",
    md: "h-12 px-4 text-button",
    lg: "h-12 px-6 text-[15px] leading-[1.2]",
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
            className={`${base} ${sizes[size]} ${fits[fit]} ${variants[variant]} ${className}`}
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
