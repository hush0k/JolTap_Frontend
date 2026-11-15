import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { buttonStateClasses, buttonVariants } from "@/shared/lib";
import type { ButtonVariant } from "@/shared/lib";

type Fit = "full" | "fit";
type Size = "sm" | "md" | "lg";

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: ButtonVariant;
    fit?: Fit;
    size?: Size;
    loading?: boolean;
    iconLeft?: ReactNode;
    iconRight?: ReactNode;
}

const base = "inline-flex items-center justify-center gap-2 rounded-field font-semibold transition"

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
            className={`${base} ${sizes[size]} ${fits[fit]} ${buttonStateClasses(buttonVariants[variant], !!disabled, loading)} ${className}`}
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
