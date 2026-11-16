import type { ButtonHTMLAttributes } from "react";
import { Loader2 } from "lucide-react";
import { buttonStateClasses, buttonVariants } from "@/shared/lib";
import type { ButtonVariant, StateStyle } from "@/shared/lib";
import type { LucideIcon } from "lucide-react";

type Size = "sm" | "md" | "lg";
type Tone = "default" | "onScrim";
type Shape = "square" | "round";
// Extra looks used by app chrome: a hairline-bordered round button and the mustard accent button
type ExtraVariant = "bordered" | "accent";

// Accent has no hover in the mockup, so its hover style is intentionally empty
const variantStyles: Record<ButtonVariant | ExtraVariant, StateStyle> = {
    ...buttonVariants,
    bordered: { color: "border border-hairline bg-transparent text-ink", hover: "hover:bg-surface-soft", disabled: "border border-hairline bg-disabled-bg text-disabled-ink" },
    accent: { color: "bg-mustard-400 text-ink", hover: "", disabled: "bg-disabled-bg text-disabled-ink" },
};

// Light-on-dark style for buttons over dark media or scrim layers
const onScrimStyle: StateStyle = {
    color: "bg-transparent text-on-scrim",
    hover: "hover:bg-on-scrim/15",
    disabled: "bg-transparent text-on-scrim/40",
};

export type IconButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "aria-label"> & {
    icon: LucideIcon;
    "aria-label": string;
    variant?: ButtonVariant | ExtraVariant;
    size?: Size;
    // "round" makes the button a circle
    shape?: Shape;
    // "onScrim" overrides variant colors for use on dark backgrounds
    tone?: Tone;
    loading?: boolean;
}

const base = "relative inline-flex shrink-0 items-center justify-center transition motion-reduce:transition-none"

const sizes: Record<Size, string> = {
    // Visually 36px, hit area expanded to 44px
    sm: "size-9 before:absolute before:-inset-1 before:content-['']",
    md: "size-11",
    // Visually 40px, hit area expanded to 44px
    lg: "size-10 before:absolute before:-inset-0.5 before:content-['']",
};

const iconSizes: Record<Size, string> = {
    sm: "size-4",
    md: "size-5",
    lg: "size-5",
};

export function IconButton({
    icon: Icon,
    className = "",
    variant = "text",
    size = "md",
    shape = "square",
    tone = "default",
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
            className={`${base} ${shape === "round" ? "rounded-full" : "rounded-field"} ${sizes[size]} ${buttonStateClasses(tone === "onScrim" ? onScrimStyle : variantStyles[variant], !!disabled, loading)} ${className}`}
        >
            {loading ? (
                <Loader2 aria-hidden="true" data-testid="icon-button-spinner" className={`${iconSizes[size]} shrink-0 motion-safe:animate-spin`} />
            ) : (
                <Icon aria-hidden="true" className={`${iconSizes[size]} shrink-0`} />
            )}
        </button>
    );
}
