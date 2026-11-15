import { type InputHTMLAttributes, type ReactNode, useId } from "react";
import { switchTrackClasses } from "../../lib";

export type SwitchProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "children"> & {
    // Visible label; without it pass aria-label so the switch keeps an accessible name
    label?: ReactNode
}

const track = "relative block h-8 w-13 shrink-0 rounded-pill border-2"

// The thumb is a child of the track, so the input's checked state is reached with
// peer-checked:[&>span] on the track. The check icon is visible only when on.
const thumbBase = "absolute top-0.5 left-0.5 flex size-6 items-center justify-center rounded-full " +
    "transition-[left] duration-150 motion-reduce:transition-none [&>svg]:hidden"

const trackChecked = "peer-checked:[&>span]:left-[22px] peer-checked:[&>span>svg]:block"
const thumbCheckedColor = "peer-checked:[&>span]:bg-on-primary"

const thumbColors = {
    default: "bg-ink-muted text-primary",
    disabled: "bg-disabled-ink text-disabled-bg",
}

export function Switch({ label, id, className = "", disabled, ...props }: SwitchProps) {
    const autoId = useId()
    const inputId = id ?? autoId
    const state = disabled ? "disabled" : "default"

    return (
        <label
            htmlFor={inputId}
            className={`group flex min-h-11 items-center gap-3 px-1 text-body ${disabled ? "cursor-not-allowed text-disabled-ink" : "cursor-pointer text-ink"} ${className}`}
        >
            <input
                {...props}
                id={inputId}
                type={"checkbox"}
                role={"switch"}
                disabled={disabled}
                className={"peer sr-only"}
            />
            <span aria-hidden className={`${track} ${trackChecked} ${disabled ? "" : thumbCheckedColor} ${switchTrackClasses(Boolean(disabled))}`}>
                <span className={`${thumbBase} ${thumbColors[state]}`}>
                    <svg width={14} height={14} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"}
                        strokeWidth={3.2} strokeLinecap={"round"} strokeLinejoin={"round"}>
                        <path d={"M5 12l5 5 9-10"} />
                    </svg>
                </span>
            </span>
            {label}
        </label>
    )
}
