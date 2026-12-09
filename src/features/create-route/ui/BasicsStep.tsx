import { useTranslation } from "react-i18next";
import { LocationFields } from "@/entities/location";
import { Chip } from "@/shared/ui/Chip";
import { DatePicker } from "@/shared/ui/DatePicker";
import { Input } from "@/shared/ui/Input";
import { Stepper } from "@/shared/ui/Stepper";
import { DIFFICULTIES } from "../model/options";
import { ROUTE_NAME_MAX, type RouteFormData } from "../model/types";
import type { BasicsErrors, ErrorCode } from "../model/validation";
import { PathEditor } from "./PathEditor";

type BasicsStepProps = {
    value: RouteFormData
    errors: BasicsErrors
    onChange: (change: Partial<RouteFormData>) => void
}

export function BasicsStep({ value, errors, onChange }: BasicsStepProps) {
    const { t } = useTranslation("createRoute")
    const err = (key?: ErrorCode) => (key ? t(`createRoute.errors.${key}`) : undefined)

    return (
        <div className={"flex flex-col gap-4"}>
            <Input
                label={t("createRoute.name")}
                value={value.name}
                onChange={(e) => onChange({ name: e.target.value })}
                maxLength={ROUTE_NAME_MAX}
                placeholder={t("createRoute.namePlaceholder")}
                error={err(errors.name)}
            />

            <fieldset className={"flex flex-col gap-2"}>
                <legend className={"mb-2 text-body-sm font-semibold"}>{t("createRoute.difficulty")}</legend>
                <div className={"flex flex-wrap gap-2"}>
                    {DIFFICULTIES.map((difficulty) => (
                        <Chip
                            key={difficulty}
                            selected={value.difficulty === difficulty}
                            // Pressing the chosen one again clears it: difficulty is optional
                            onClick={() => onChange({ difficulty: value.difficulty === difficulty ? "" : difficulty })}
                        >
                            {t(`createRoute.enums.difficulty.${difficulty}`)}
                        </Chip>
                    ))}
                </div>
            </fieldset>

            <LocationFields
                optional
                country={value.country}
                city={value.city}
                onChange={(location) => onChange(location)}
            />

            <div className={"grid gap-3 sm:grid-cols-2"}>
                <DatePicker
                    label={t("createRoute.startedAt")}
                    value={value.startedAt}
                    onValueChange={(startedAt) => onChange({ startedAt })}
                    error={err(errors.dates)}
                />
                <DatePicker
                    label={t("createRoute.endedAt")}
                    value={value.endedAt}
                    onValueChange={(endedAt) => onChange({ endedAt })}
                />
            </div>

            <div className={"grid gap-3 sm:grid-cols-2 sm:items-end"}>
                <Stepper
                    label={t("createRoute.travelers")}
                    min={1}
                    max={100}
                    value={value.travelers}
                    onChange={(travelers) => onChange({ travelers })}
                />
                <Input
                    label={t("createRoute.distance")}
                    optional
                    inputMode={"decimal"}
                    value={value.distanceKm}
                    onChange={(e) => onChange({ distanceKm: e.target.value })}
                    error={err(errors.distance)}
                />
            </div>

            <PathEditor value={value.path} onChange={(path) => onChange({ path })} error={err(errors.path)} />
        </div>
    )
}
