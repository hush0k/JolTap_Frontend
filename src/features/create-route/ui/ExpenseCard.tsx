import { useTranslation } from "react-i18next";
import { Trash2 } from "lucide-react";
import { CitySelect } from "@/entities/location";
import { IconButton } from "@/shared/ui/IconButton";
import { Input } from "@/shared/ui/Input";
import { Select } from "@/shared/ui/Select";
import { Stepper } from "@/shared/ui/Stepper";
import { Switch } from "@/shared/ui/Switch";
import { Textarea } from "@/shared/ui/Textarea";
import {
    ACCOMMODATION_TYPES, CURRENCIES, FOOD_PLACE_TYPES, FUEL_TRANSPORT, FUEL_TYPES, MEAL_PLANS, OTHER_EXPENSE_TYPES,
    TRANSPORT_TYPES,
} from "../model/options";
import { EXPENSE_DESCRIPTION_MAX, type Expense } from "../model/types";
import type { ErrorCode, ExpenseErrors } from "../model/validation";
import { OptionSelect } from "./OptionSelect";

type ExpenseCardProps = {
    expense: Expense
    errors: ExpenseErrors[string] | undefined
    // Country of the route: transport cities are chosen from it
    countryId: string
    onChange: (expense: Expense) => void
    onRemove: () => void
}

const RATINGS = ["1", "2", "3", "4", "5"] as const

export function ExpenseCard({ expense, errors, countryId, onChange, onRemove }: ExpenseCardProps) {
    const { t } = useTranslation("createRoute")
    // The union is narrowed by `category`, so a patch is applied through a cast on the merged object
    const patch = (change: Record<string, unknown>) => onChange({ ...expense, ...change } as Expense)
    const err = (key: ErrorCode | undefined) => (key ? t(`createRoute.errors.${key}`) : undefined)

    return (
        <section
            aria-label={t(`createRoute.categories.${expense.category}`)}
            className={"flex flex-col gap-3 rounded-md border border-hairline bg-surface p-4"}
        >
            <div className={"flex items-center justify-between gap-2"}>
                <h3 className={"text-title"}>{t(`createRoute.categories.${expense.category}`)}</h3>
                <IconButton
                    icon={Trash2}
                    variant={"text"}
                    aria-label={t("createRoute.expenses.remove")}
                    onClick={onRemove}
                />
            </div>

            <Input
                label={t("createRoute.expenses.name")}
                value={expense.name}
                onChange={(e) => patch({ name: e.target.value })}
                maxLength={255}
                error={err(errors?.name)}
            />

            <div className={"grid grid-cols-[1fr_7rem] gap-3"}>
                <Input
                    label={t("createRoute.expenses.price")}
                    optional
                    inputMode={"decimal"}
                    value={expense.price}
                    onChange={(e) => patch({ price: e.target.value })}
                    error={err(errors?.price)}
                />
                <Select
                    label={t("createRoute.expenses.currency")}
                    options={CURRENCIES.map((c) => ({ value: c, label: c }))}
                    value={expense.currency}
                    onChange={(e) => patch({ currency: e.target.value })}
                />
            </div>

            {expense.category === "FOOD" && (
                <>
                    <OptionSelect
                        label={t("createRoute.food.placeType")} group={"foodPlaceType"} values={FOOD_PLACE_TYPES}
                        value={expense.foodPlaceType} onChange={(v) => patch({ foodPlaceType: v })}
                    />
                    <Input
                        label={t("createRoute.food.dish")} optional value={expense.food} maxLength={255}
                        onChange={(e) => patch({ food: e.target.value })}
                    />
                    <Select
                        label={t("createRoute.food.rating")}
                        placeholder={t("createRoute.choose")}
                        options={RATINGS.map((r) => ({ value: r, label: `${r} / 5` }))}
                        value={expense.rating}
                        onChange={(e) => patch({ rating: e.target.value })}
                    />
                </>
            )}

            {expense.category === "APARTMENT" && (
                <>
                    <OptionSelect
                        label={t("createRoute.apartment.type")} group={"accommodationType"} values={ACCOMMODATION_TYPES}
                        value={expense.accommodationType} onChange={(v) => patch({ accommodationType: v })}
                    />
                    <OptionSelect
                        label={t("createRoute.apartment.mealPlan")} group={"mealPlan"} values={MEAL_PLANS}
                        value={expense.mealPlan} onChange={(v) => patch({ mealPlan: v })}
                    />
                    <div className={"grid gap-3 sm:grid-cols-2"}>
                        <Stepper
                            label={t("createRoute.apartment.nights")} min={1} max={365}
                            value={expense.nights} onChange={(nights) => patch({ nights })}
                        />
                        <Stepper
                            label={t("createRoute.apartment.guests")} min={1} max={50}
                            value={expense.guests} onChange={(guests) => patch({ guests })}
                        />
                    </div>
                </>
            )}

            {expense.category === "TRANSPORTATION" && (
                <>
                    <OptionSelect
                        label={t("createRoute.transport.type")} group={"transportType"} values={TRANSPORT_TYPES}
                        value={expense.transportType} onChange={(v) => patch({ transportType: v, fuelType: "" })}
                    />
                    {(FUEL_TRANSPORT as readonly string[]).includes(expense.transportType) && (
                        <OptionSelect
                            label={t("createRoute.transport.fuel")} group={"fuelType"} values={FUEL_TYPES}
                            value={expense.fuelType} onChange={(v) => patch({ fuelType: v })}
                        />
                    )}
                    <div className={"grid gap-3 sm:grid-cols-2"}>
                        <CitySelect
                            label={t("createRoute.transport.from")} countryId={countryId}
                            value={expense.cityFromId} onChange={(cityFromId) => patch({ cityFromId })}
                        />
                        <CitySelect
                            label={t("createRoute.transport.to")} countryId={countryId}
                            value={expense.cityToId} onChange={(cityToId) => patch({ cityToId })}
                        />
                    </div>
                    <Input
                        label={t("createRoute.transport.distance")} optional inputMode={"numeric"}
                        value={expense.distanceKm} onChange={(e) => patch({ distanceKm: e.target.value })}
                    />
                    <Switch
                        label={t("createRoute.transport.roundTrip")} checked={expense.roundTrip}
                        onChange={(e) => patch({ roundTrip: e.target.checked })}
                    />
                </>
            )}

            {expense.category === "TICKET" && (
                <Stepper
                    label={t("createRoute.ticket.quantity")} min={1} max={100}
                    value={expense.quantity} onChange={(quantity) => patch({ quantity })}
                />
            )}

            {expense.category === "OTHER" && (
                <OptionSelect
                    label={t("createRoute.other.type")} group={"otherExpenseType"} values={OTHER_EXPENSE_TYPES}
                    value={expense.otherExpenseType} onChange={(v) => patch({ otherExpenseType: v })}
                />
            )}

            <details className={"group"}>
                <summary className={"cursor-pointer py-2 text-body-sm font-semibold text-ink-muted"}>
                    {t("createRoute.expenses.more")}
                </summary>
                <div className={"flex flex-col gap-3 pt-2"}>
                    <Input
                        label={t("createRoute.expenses.website")} optional type={"url"} value={expense.website}
                        onChange={(e) => patch({ website: e.target.value })} maxLength={2048}
                        error={err(errors?.website)}
                    />
                    <Input
                        label={t("createRoute.expenses.phone")} optional type={"tel"} value={expense.phone}
                        onChange={(e) => patch({ phone: e.target.value })} maxLength={50}
                        error={err(errors?.phone)}
                    />
                    <Textarea
                        label={t("createRoute.expenses.description")} optional rows={3}
                        value={expense.description} maxLength={EXPENSE_DESCRIPTION_MAX}
                        onChange={(e) => patch({ description: e.target.value })}
                    />
                </div>
            </details>
        </section>
    )
}
