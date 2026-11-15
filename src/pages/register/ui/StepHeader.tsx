import { useTranslation } from "react-i18next";
import { IoChevronBack } from "react-icons/io5";
import { StepProgress } from "./StepProgress";

type StepHeaderProps = {
    current: number
    total: number
    stepLabel: string
    onBack: () => void
}

// Шапка шага: на телефоне — круглая кнопка «назад» слева от текста шага; на компьютере «назад» живёт в верхней панели
export function StepHeader({ current, total, stepLabel, onBack }: StepHeaderProps) {
    const { t } = useTranslation("registerPage")
    const stepText = t("step", { current, total })

    return (
        <div className={"flex flex-col gap-3"}>
            <div className={"flex items-center gap-3"}>
                <button
                    type={"button"}
                    onClick={onBack}
                    aria-label={t("back")}
                    className={"flex size-11 shrink-0 items-center justify-center rounded-full bg-surface shadow-card transition-transform duration-200 active:scale-95 lg:hidden"}
                >
                    <IoChevronBack size={22} />
                </button>
                <p className={"flex flex-wrap items-baseline gap-x-2"}>
                    <span className={"text-eyebrow text-ink-muted"}>{stepText}</span>
                    <span className={"text-body-sm font-semibold"}>{stepLabel}</span>
                </p>
            </div>
            <StepProgress current={current} total={total} label={`${stepText}: ${stepLabel}`} />
        </div>
    )
}
