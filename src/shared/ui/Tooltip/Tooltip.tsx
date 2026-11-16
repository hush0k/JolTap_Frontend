import { Children, cloneElement, isValidElement, type ReactElement, type ReactNode, useEffect, useId, useRef, useState } from "react";
import type { LucideIcon } from "lucide-react";

export type TooltipPlacement = "top" | "bottom" | "left" | "right"
export type TooltipProps = {
    // Already translated text
    text: string
    // Single focusable trigger
    children: ReactNode
    placement?: TooltipPlacement
    icon?: LucideIcon
    className?: string
}

const bubble: Record<TooltipPlacement, string> = {
    top: "bottom-full left-1/2 mb-2.5 -translate-x-1/2",
    bottom: "top-full left-1/2 mt-2.5 -translate-x-1/2",
    left: "right-full top-1/2 mr-2.5 -translate-y-1/2",
    right: "left-full top-1/2 ml-2.5 -translate-y-1/2",
}
const arrow: Record<TooltipPlacement, string> = {
    top: "-bottom-1 left-1/2 -ml-1",
    bottom: "-top-1 left-1/2 -ml-1",
    left: "-right-1 top-1/2 -mt-1",
    right: "-left-1 top-1/2 -mt-1",
}

const SHOW_DELAY = 300

export function Tooltip({ text, children, placement = "top", icon: Icon, className = "" }: TooltipProps) {
    const id = useId()
    const [visible, setVisible] = useState(false)
    const timer = useRef<number>(undefined)

    const clear = () => window.clearTimeout(timer.current)
    const hide = () => { clear(); setVisible(false) }
    const showSoon = () => { clear(); timer.current = window.setTimeout(() => setVisible(true), SHOW_DELAY) }
    const showNow = () => { clear(); setVisible(true) }

    useEffect(() => clear, [])

    const child = Children.only(children)
    const trigger = isValidElement(child)
        ? cloneElement(child as ReactElement<{ "aria-describedby"?: string }>, {
            "aria-describedby": [(child.props as { "aria-describedby"?: string })["aria-describedby"], id].filter(Boolean).join(" "),
        })
        : child

    return (
        <span
            className={`relative inline-flex ${className}`}
            onMouseEnter={showSoon}
            onMouseLeave={hide}
            onFocus={showNow}
            onBlur={hide}
            onKeyDown={(e) => { if (e.key === "Escape") hide() }}
        >
            {trigger}
            <span
                id={id}
                role={"tooltip"}
                aria-hidden={!visible}
                className={`pointer-events-none absolute z-40 flex w-max max-w-[220px] items-center gap-2 rounded-sm bg-ink px-3 py-2 ` +
                    `text-badge leading-[1.35] text-canvas shadow-raised transition-opacity duration-[120ms] motion-reduce:transition-none ` +
                    `${bubble[placement]} ${visible ? "opacity-100" : "opacity-0"}`}
            >
                {Icon && <Icon aria-hidden size={16} className={"shrink-0"} />}
                {text}
                <span aria-hidden className={`absolute size-2 rotate-45 bg-ink ${arrow[placement]}`} />
            </span>
        </span>
    )
}
