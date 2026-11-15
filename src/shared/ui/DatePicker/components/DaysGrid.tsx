import { type KeyboardEvent, useEffect, useRef } from "react";
import { addDays, buildMonthGrid, formatLongDate, isSameDay, type MonthView } from "../helpers/date";

type DaysGridProps = {
    view: MonthView
    weekdays: string[]
    locale: string
    selected: Date | null
    // День, на котором стоит фокус клавиатуры
    focused: Date
    isDisabled: (date: Date) => boolean
    onSelect: (date: Date) => void
    onFocusMove: (date: Date) => void
}

const KEY_STEPS: Record<string, number> = {
    ArrowLeft: -1,
    ArrowRight: 1,
    ArrowUp: -7,
    ArrowDown: 7,
}

export function DaysGrid({ view, weekdays, locale, selected, focused, isDisabled, onSelect, onFocusMove }: DaysGridProps) {
    const gridRef = useRef<HTMLDivElement>(null)
    const days = buildMonthGrid(view)
    // Если месяц перелистнули кнопками, фокусируемый день — первое число этого месяца
    const isFocusedVisible = focused.getFullYear() === view.year && focused.getMonth() === view.month
    const target = isFocusedVisible ? focused : new Date(view.year, view.month, 1)

    // Фокус следует за днём, выбранным стрелками, — но только если он уже внутри сетки
    useEffect(() => {
        const grid = gridRef.current
        if (!grid?.contains(document.activeElement)) return
        grid.querySelector<HTMLButtonElement>("[tabindex='0']")?.focus()
    }, [focused])

    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        const step = KEY_STEPS[event.key]
        if (!step) return
        event.preventDefault()
        const next = addDays(target, step)
        if (!isDisabled(next)) onFocusMove(next)
    }

    return (
        <div>
            <div className={"grid grid-cols-7 pb-1"} aria-hidden>
                {weekdays.map((name) => (
                    <span key={name} className={"flex h-8 items-center justify-center text-caption text-ink-muted"}>
                        {name}
                    </span>
                ))}
            </div>

            <div ref={gridRef} role={"group"} onKeyDown={handleKeyDown} className={"grid grid-cols-7 gap-y-1"}>
                {days.map((date) => {
                    const inMonth = date.getMonth() === view.month
                    const isSelected = isSameDay(date, selected)
                    const disabled = isDisabled(date)
                    return (
                        <div key={date.getTime()} className={"flex justify-center"}>
                            <button
                                type={"button"}
                                tabIndex={isSameDay(date, target) ? 0 : -1}
                                onClick={() => onSelect(date)}
                                disabled={disabled}
                                aria-pressed={isSelected}
                                aria-label={formatLongDate(date, locale)}
                                className={`size-10 rounded-full text-body-sm transition-transform duration-200 active:scale-95 disabled:cursor-not-allowed disabled:opacity-30 disabled:active:scale-100 ${
                                    isSelected
                                        ? "bg-primary font-semibold text-on-primary"
                                        : `${inMonth ? "text-ink" : "text-ink-muted"} hover:bg-surface-soft`
                                }`}
                            >
                                {date.getDate()}
                            </button>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
