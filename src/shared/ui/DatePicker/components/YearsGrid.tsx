import { YEARS_PER_PAGE } from "../helpers/date";

type YearsGridProps = {
    // Первый год на странице
    start: number
    selectedYear: number | null
    isDisabled: (year: number) => boolean
    onSelect: (year: number) => void
}

export function YearsGrid({ start, selectedYear, isDisabled, onSelect }: YearsGridProps) {
    const years = Array.from({ length: YEARS_PER_PAGE }, (_, i) => start + i)

    return (
        <div className={"grid grid-cols-3 gap-2 py-1"}>
            {years.map((year) => {
                const selected = year === selectedYear
                return (
                    <button
                        key={year}
                        type={"button"}
                        onClick={() => onSelect(year)}
                        disabled={isDisabled(year)}
                        aria-pressed={selected}
                        className={`h-12 rounded-full text-body-sm font-semibold transition-transform duration-200 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:active:scale-100 ${
                            selected ? "bg-primary text-on-primary" : "bg-surface-soft text-ink hover:bg-hairline"
                        }`}
                    >
                        {year}
                    </button>
                )
            })}
        </div>
    )
}
