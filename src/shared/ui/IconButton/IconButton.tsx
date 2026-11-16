import type { ButtonHTMLAttributes } from "react";
import { Loader2 } from "lucide-react";
import { buttonStateClasses, buttonVariants } from "@/shared/lib";
import type { ButtonVariant, StateStyle } from "@/shared/lib";
import type { LucideIcon } from "lucide-react";

type Size = "sm" | "md";
type Tone = "default" | "onScrim";

// Light-on-dark style for buttons over dark media or scrim layers
const onScrimStyle: StateStyle = {
    color: "bg-transparent text-on-scrim",
    hover: "hover:bg-on-scrim/15",
    disabled: "bg-transparent text-on-scrim/40",
};

export type IconButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "aria-label"> & {
    icon: LucideIcon;
    "aria-label": string;
    variant?: ButtonVariant;
    size?: Size;
    // "onScrim" overrides variant colors for use on dark backgrounds
    tone?: Tone;
    loading?: boolean;
}

const base = "relative inline-flex shrink-0 items-center justify-center rounded-field transition motion-reduce:transition-none"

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
            className={`${base} ${sizes[size]} ${buttonStateClasses(tone === "onScrim" ? onScrimStyle : buttonVariants[variant], !!disabled, loading)} ${className}`}
        >
            {loading ? (
                <Loader2 aria-hidden="true" data-testid="icon-button-spinner" className={`${iconSizes[size]} shrink-0 motion-safe:animate-spin`} />
            ) : (
                <Icon aria-hidden="true" className={`${iconSizes[size]} shrink-0`} />
            )}
        </button>
    );
}
