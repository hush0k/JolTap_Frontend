import { IoChevronBack, IoChevronDown, IoChevronForward } from "react-icons/io5";

type CalendarHeaderProps = {
    title: string
    titleLabel: string
    // Открыт выбор года — стрелка у заголовка переворачивается
    expanded: boolean
    onTitleClick: () => void
    prevLabel: string
    nextLabel: string
    onPrev: () => void
    onNext: () => void
    prevDisabled: boolean
    nextDisabled: boolean
}

const navButton = "flex size-10 items-center justify-center rounded-full bg-surface-soft text-ink transition-transform duration-200 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:active:scale-100"

export function CalendarHeader({
    title, titleLabel, expanded, onTitleClick, prevLabel, nextLabel, onPrev, onNext, prevDisabled, nextDisabled,
}: CalendarHeaderProps) {
    return (
        <div className={"flex items-center justify-between gap-2"}>
            <button
                type={"button"}
                onClick={onTitleClick}
                aria-label={`${title}. ${titleLabel}`}
                aria-expanded={expanded}
                className={"flex items-center gap-1 rounded-full px-2 py-1 text-body font-semibold text-ink hover:bg-surface-soft"}
            >
                <span aria-live={"polite"}>{title}</span>
                <IoChevronDown
                    size={16}
                    aria-hidden
                    className={`transition-transform duration-200 ${expanded ? "rotate-180" : ""}`}
                />
            </button>

            <div className={"flex gap-2"}>
                <button type={"button"} onClick={onPrev} disabled={prevDisabled} aria-label={prevLabel} className={navButton}>
                    <IoChevronBack size={18} aria-hidden />
                </button>
                <button type={"button"} onClick={onNext} disabled={nextDisabled} aria-label={nextLabel} className={navButton}>
                    <IoChevronForward size={18} aria-hidden />
                </button>
            </div>
        </div>
    )
}
