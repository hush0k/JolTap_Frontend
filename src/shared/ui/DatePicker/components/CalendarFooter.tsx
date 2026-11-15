type CalendarFooterProps = {
    clearLabel: string
    doneLabel: string
    onClear: () => void
    onDone: () => void
}

export function CalendarFooter({ clearLabel, doneLabel, onClear, onDone }: CalendarFooterProps) {
    return (
        <div className={"flex items-center justify-between border-t border-hairline pt-3"}>
            <button
                type={"button"}
                onClick={onClear}
                className={"h-10 rounded-full px-3 text-button text-ink-muted hover:bg-surface-soft hover:text-ink"}
            >
                {clearLabel}
            </button>
            <button
                type={"button"}
                onClick={onDone}
                className={"h-10 rounded-full bg-primary px-5 text-button text-on-primary transition-transform duration-200 hover:bg-primary/90 active:scale-95"}
            >
                {doneLabel}
            </button>
        </div>
    )
}
