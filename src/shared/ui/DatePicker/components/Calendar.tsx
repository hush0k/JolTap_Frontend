import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
    clampDate,
    formatMonthTitle,
    isInRange,
    isMonthInRange,
    isYearInRange,
    type MonthView,
    shiftMonth,
    today,
    weekdayNames,
    YEARS_PER_PAGE,
} from "../helpers/date";
import { CalendarFooter } from "./CalendarFooter";
import { CalendarHeader } from "./CalendarHeader";
import { DaysGrid } from "./DaysGrid";
import { YearsGrid } from "./YearsGrid";

type CalendarProps = {
    value: Date | null
    min?: Date | null
    max?: Date | null
    onDone: (date: Date | null) => void
    onClear: () => void
}

type Mode = "days" | "years"

const toView = (date: Date): MonthView => ({ year: date.getFullYear(), month: date.getMonth() })

export function Calendar({ value, min = null, max = null, onDone, onClear }: CalendarProps) {
    const { t, i18n } = useTranslation("datePicker")
    const locale = i18n.resolvedLanguage ?? "ru"
    const rootRef = useRef<HTMLDivElement>(null)

    const initial = value ?? clampDate(today(), min, max)
    const [draft, setDraft] = useState<Date | null>(value)
    const [focused, setFocused] = useState<Date>(initial)
    const [view, setView] = useState<MonthView>(toView(initial))
    const [mode, setMode] = useState<Mode>("days")
    const [yearStart, setYearStart] = useState(initial.getFullYear() - YEARS_PER_PAGE + 1)

    // При открытии сразу ставим фокус на выбранный (или сегодняшний) день
    useEffect(() => {
        rootRef.current?.querySelector<HTMLButtonElement>("[role='group'] [tabindex='0']")?.focus()
    }, [])

    const isDayDisabled = (date: Date) => !isInRange(date, min, max)
    const isYearDisabled = (year: number) => !isYearInRange(year, min, max)

    const moveTo = (date: Date) => {
        setFocused(date)
        setView(toView(date))
    }

    const selectDay = (date: Date) => {
        setDraft(date)
        moveTo(date)
    }

    const selectYear = (year: number) => {
        const date = clampDate(new Date(year, view.month, 1), min, max)
        moveTo(date)
        setMode("days")
    }

    const toggleMode = () => {
        if (mode === "days") setYearStart(view.year - YEARS_PER_PAGE + 1)
        setMode(mode === "days" ? "years" : "days")
    }

    const isDays = mode === "days"
    const yearEnd = yearStart + YEARS_PER_PAGE - 1

    const header = isDays
        ? {
            title: formatMonthTitle(view, locale),
            titleLabel: t("chooseYear"),
            prevLabel: t("prevMonth"),
            nextLabel: t("nextMonth"),
            onPrev: () => setView(shiftMonth(view, -1)),
            onNext: () => setView(shiftMonth(view, 1)),
            prevDisabled: !isMonthInRange(shiftMonth(view, -1), min, max),
            nextDisabled: !isMonthInRange(shiftMonth(view, 1), min, max),
        }
        : {
            title: `${yearStart} – ${yearEnd}`,
            titleLabel: t("backToDays"),
            prevLabel: t("prevYears"),
            nextLabel: t("nextYears"),
            onPrev: () => setYearStart(yearStart - YEARS_PER_PAGE),
            onNext: () => setYearStart(yearStart + YEARS_PER_PAGE),
            prevDisabled: isYearDisabled(yearStart - 1),
            nextDisabled: isYearDisabled(yearEnd + 1),
        }

    return (
        <div ref={rootRef} className={"flex flex-col gap-3"}>
            <CalendarHeader {...header} expanded={!isDays} onTitleClick={toggleMode} />

            {/* Одинаковая высота у дней и годов: шторка не прыгает при переключении */}
            <div className={"min-h-[18.5rem]"}>
                {isDays ? (
                    <DaysGrid
                        view={view}
                        weekdays={weekdayNames(locale)}
                        locale={locale}
                        selected={draft}
                        focused={focused}
                        isDisabled={isDayDisabled}
                        onSelect={selectDay}
                        onFocusMove={moveTo}
                    />
                ) : (
                    <YearsGrid
                        start={yearStart}
                        selectedYear={view.year}
                        isDisabled={isYearDisabled}
                        onSelect={selectYear}
                    />
                )}
            </div>

            <CalendarFooter
                clearLabel={t("clear")}
                doneLabel={t("done")}
                onClear={onClear}
                onDone={() => onDone(draft)}
            />
        </div>
    )
}
