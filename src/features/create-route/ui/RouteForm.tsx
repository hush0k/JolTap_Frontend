import { type FormEvent, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Alert } from "@/shared/ui/Alert";
import { Button } from "@/shared/ui/Button";
import { ProgressBar } from "@/shared/ui/ProgressBar";
import { SaveStatus } from "@/shared/ui/SaveStatus";
import { getRouteDraft, newSession } from "../api/createRoute";
import { useRouteDraft } from "../api/useRouteDraft";
import { emptyRouteForm, type RouteFormData } from "../model/types";
import { type BasicsErrors, type ExpenseErrors, validateBasics, validateExpenses } from "../model/validation";
import { BasicsStep } from "./BasicsStep";
import { DetailsStep } from "./DetailsStep";
import { ExpensesStep } from "./ExpensesStep";

const STEPS = ["basics", "expenses", "details"] as const

type RouteFormProps = {
    onCreated: () => void
    // Back from the first step leaves the form
    onExit: () => void
    // Continue a saved draft instead of starting a new route
    draftId?: string
}

export function RouteForm({ onCreated, onExit, draftId }: RouteFormProps) {
    const { t } = useTranslation("createRoute")
    const draft = useQuery({
        queryKey: ["route", "draft", draftId],
        queryFn: () => getRouteDraft(draftId as string),
        enabled: Boolean(draftId),
        // The form owns the state from here on
        staleTime: Infinity,
        gcTime: 0,
    })
    if (!draftId) return <RouteEditor onCreated={onCreated} onExit={onExit} />
    if (draft.isError) return <Alert title={t("createRoute.draftFailedTitle")} text={t("createRoute.draftFailedText")} />
    if (!draft.data) return <p className={"text-body-sm text-ink-muted"}>{t("createRoute.draftLoading")}</p>
    return <RouteEditor onCreated={onCreated} onExit={onExit} draft={draft.data} />
}

type RouteEditorProps = Omit<RouteFormProps, "draftId"> & {
    draft?: { id: string; data: RouteFormData }
}

function RouteEditor({ onCreated, onExit, draft }: RouteEditorProps) {
    const { t } = useTranslation("createRoute")
    const [step, setStep] = useState(0)
    const [data, setData] = useState<RouteFormData>(draft?.data ?? emptyRouteForm)
    const [basicsErrors, setBasicsErrors] = useState<BasicsErrors>({})
    const [expenseErrors, setExpenseErrors] = useState<ExpenseErrors>({})
    // Survives retries of the same form so the route is not created twice
    const [session] = useState(() => newSession(draft?.id))
    const { status, publish: mutation } = useRouteDraft(data, session, Boolean(draft))

    const update = (change: Partial<RouteFormData>) => setData((prev) => ({ ...prev, ...change }))
    const goTo = (next: number) => {
        setStep(next)
        window.scrollTo({ top: 0 })
    }

    const handleBack = () => (step === 0 ? onExit() : goTo(step - 1))

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        if (step === 0) {
            const errors = validateBasics(data)
            setBasicsErrors(errors)
            if (Object.keys(errors).length === 0) goTo(1)
            return
        }
        if (step === 1) {
            const errors = validateExpenses(data.expenses)
            setExpenseErrors(errors)
            if (Object.keys(errors).length === 0) goTo(2)
            return
        }
        mutation.mutate(data, { onSuccess: onCreated })
    }

    const last = step === STEPS.length - 1
    const stepLabel = t(`createRoute.steps.${STEPS[step]}`)

    return (
        <form className={"flex flex-col gap-5"} onSubmit={handleSubmit} noValidate>
            <div className={"flex flex-col gap-2"}>
                <p className={"flex flex-wrap items-baseline gap-x-2"}>
                    <span className={"text-eyebrow text-ink-muted"}>
                        {t("createRoute.step", { current: step + 1, total: STEPS.length })}
                    </span>
                    <span className={"text-body-sm font-semibold"}>{stepLabel}</span>
                </p>
                <ProgressBar value={step + 1} max={STEPS.length} aria-label={stepLabel} />
            </div>

            {step === 0 && <BasicsStep value={data} errors={basicsErrors} onChange={update} />}
            {step === 1 && (
                <ExpensesStep
                    expenses={data.expenses}
                    errors={expenseErrors}
                    countryId={data.country}
                    onChange={(expenses) => update({ expenses })}
                />
            )}
            {step === 2 && <DetailsStep value={data} onChange={update} />}

            <SaveStatus
                status={status}
                labels={{ saving: t("createRoute.saving"), saved: t("createRoute.saved"), error: t("createRoute.saveFailed") }}
            />
            <p className={"-mt-3 text-body-sm text-ink-muted"}>{t("createRoute.draftHint")}</p>

            {mutation.isError && (
                <Alert title={t("createRoute.failedTitle")} text={t("createRoute.failedText")} />
            )}

            {/* On mobile the buttons stick to the screen bottom so they stay visible without scrolling */}
            <div className={"sticky bottom-0 -mx-5 flex flex-col gap-2 bg-surface px-5 pt-2 pb-4 md:static md:mx-0 md:px-0 md:pb-0"}>
                <Button type={"submit"} fit={"full"} size={"lg"} loading={mutation.isPending}>
                    {last ? t("createRoute.submit") : t("createRoute.next")}
                </Button>
                <Button fit={"full"} size={"lg"} variant={"text"} onClick={handleBack} disabled={mutation.isPending}>
                    {t("createRoute.back")}
                </Button>
            </div>
        </form>
    )
}
