type StepProgressProps = {
    current: number
    total: number
    label: string
}

// Полоска из сегментов: пройденные — зелёные, остальные — песок
export function StepProgress({ current, total, label }: StepProgressProps) {
    return (
        <div
            role="progressbar"
            aria-valuemin={1}
            aria-valuemax={total}
            aria-valuenow={current}
            aria-label={label}
            className={"flex gap-1.5"}
        >
            {Array.from({ length: total }, (_, i) => (
                <span
                    key={i}
                    className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${i < current ? "bg-primary" : "bg-sand-300"}`}
                />
            ))}
        </div>
    )
}
