type StepHeadingProps = {
    title: string
    subtitle: string
}

export function StepHeading({ title, subtitle }: StepHeadingProps) {
    return (
        <div className={"space-y-2"}>
            <h1 className={"text-display"}>{title}</h1>
            <p className={"text-body text-ink-muted md:text-body-lg"}>{subtitle}</p>
        </div>
    )
}
