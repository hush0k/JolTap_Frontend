import { useTranslation } from "react-i18next";
import { Chip } from "@/shared/ui/Chip";
import { CATEGORIES, type Category } from "../model/options";
import { newExpense } from "../model/expenses";
import type { Expense } from "../model/types";
import type { ExpenseErrors } from "../model/validation";
import { ExpenseCard } from "./ExpenseCard";

type ExpensesStepProps = {
    expenses: Expense[]
    errors: ExpenseErrors
    countryId: string
    onChange: (expenses: Expense[]) => void
}

export function ExpensesStep({ expenses, errors, countryId, onChange }: ExpensesStepProps) {
    const { t } = useTranslation("createRoute")
    const add = (category: Category) => onChange([...expenses, newExpense(category)])

    return (
        <div className={"flex flex-col gap-4"}>
            <div className={"flex flex-col gap-2"}>
                <p className={"text-body-sm font-semibold"}>{t("createRoute.expenses.addTitle")}</p>
                <div className={"flex flex-wrap gap-2"}>
                    {CATEGORIES.map((category) => (
                        <Chip key={category} onClick={() => add(category)}>
                            + {t(`createRoute.categories.${category}`)}
                        </Chip>
                    ))}
                </div>
            </div>

            {expenses.length === 0 && (
                <p className={"rounded-md border border-dashed border-border-strong p-4 text-body-sm text-ink-muted"}>
                    {t("createRoute.expenses.empty")}
                </p>
            )}

            {expenses.map((expense) => (
                <ExpenseCard
                    key={expense.id}
                    expense={expense}
                    errors={errors[expense.id]}
                    countryId={countryId}
                    onChange={(next) => onChange(expenses.map((e) => (e.id === next.id ? next : e)))}
                    onRemove={() => onChange(expenses.filter((e) => e.id !== expense.id))}
                />
            ))}
        </div>
    )
}
