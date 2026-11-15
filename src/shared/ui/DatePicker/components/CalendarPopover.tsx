import { useRef } from "react";
import { usePopoverPlacement } from "../helpers/usePopoverPlacement";
import { Calendar } from "./Calendar";

type CalendarPopoverProps = {
    label: string
    value: Date | null
    min: Date | null
    max: Date | null
    onDone: (date: Date | null) => void
    onClear: () => void
    onClose: () => void
}

// На телефоне — шторка снизу поверх затемнения, на sm+ — поповер под полем
export function CalendarPopover({ label, onClose, ...calendarProps }: CalendarPopoverProps) {
    const popoverRef = useRef<HTMLDivElement>(null)
    const { up, alignRight } = usePopoverPlacement(popoverRef, true)

    const vertical = up ? "sm:bottom-full sm:top-auto sm:mb-2" : "sm:top-full sm:bottom-auto sm:mt-2"
    const horizontal = alignRight ? "sm:right-0 sm:left-auto" : "sm:left-0 sm:right-auto"

    return (
        <>
            <div className={"fixed inset-0 z-40 bg-scrim sm:hidden"} onClick={onClose} aria-hidden />
            <div
                ref={popoverRef}
                role={"dialog"}
                aria-label={label}
                className={`fixed inset-x-0 bottom-0 z-50 rounded-t-lg bg-surface p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-raised sm:absolute sm:inset-x-auto sm:z-30 sm:w-[22rem] sm:rounded-lg sm:pb-4 ${vertical} ${horizontal}`}
            >
                <Calendar {...calendarProps} />
            </div>
        </>
    )
}
