import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "outline" | "text";
type Fit = "full" | "fit";
type Size = "sm" | "md" | "lg";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: Variant;
    fit?: Fit;
    size?: Size;
}

const base = "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition active:scale-95 disabled:cursor-not-allowed disabled:active:scale-100"

const variants: Record<Variant, string> = {
    // Неактивная главная кнопка — песочная, а не полупрозрачная зелёная
    primary: "bg-primary text-on-primary hover:bg-primary/90 disabled:bg-sand-300 disabled:text-ink disabled:hover:bg-sand-300",
    outline: "border border-border-strong bg-transparent text-ink hover:bg-surface-soft disabled:opacity-50",
    text:    "bg-transparent text-ink hover:bg-surface-soft disabled:opacity-50",
};

const sizes: Record<Size, string> = {
    sm: "h-8 px-3 text-sm",
    md: "h-10 px-4 text-base",
    lg: "h-13 px-6 text-button",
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
       ...props
}: ButtonProps) {


    return (
        <button
            {...props}
            type={type}
            className={`${base} ${sizes[size]} ${fits[fit]} ${variants[variant]} ${className}`}
        />
    );
}
