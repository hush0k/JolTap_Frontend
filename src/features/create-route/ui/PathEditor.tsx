import { useTranslation } from "react-i18next";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/shared/ui/Button";
import { FieldError } from "@/shared/ui/Field";
import { IconButton } from "@/shared/ui/IconButton";
import { Input } from "@/shared/ui/Input";
import { newPoint } from "../model/expenses";
import type { PathPoint } from "../model/types";

type PathEditorProps = {
    value: PathPoint[]
    onChange: (value: PathPoint[]) => void
    error?: string
}

// Route points as a list of coordinates (no map editor yet)
export function PathEditor({ value, onChange, error }: PathEditorProps) {
    const { t } = useTranslation("createRoute")

    const patch = (id: string, change: Partial<PathPoint>) =>
        onChange(value.map((p) => (p.id === id ? { ...p, ...change } : p)))

    return (
        <fieldset className={"flex flex-col gap-3"}>
            <legend className={"text-body-sm font-semibold"}>{t("createRoute.path.title")}</legend>
            <p className={"text-body-sm text-ink-muted"}>{t("createRoute.path.hint")}</p>

            {value.map((point, index) => (
                <div key={point.id} className={"grid grid-cols-[1fr_1fr_auto] items-end gap-2"}>
                    <Input
                        label={t("createRoute.path.lat", { n: index + 1 })}
                        inputMode={"decimal"}
                        placeholder={"43.238"}
                        value={point.lat}
                        onChange={(e) => patch(point.id, { lat: e.target.value })}
                    />
                    <Input
                        label={t("createRoute.path.lng", { n: index + 1 })}
                        inputMode={"decimal"}
                        placeholder={"76.945"}
                        value={point.lng}
                        onChange={(e) => patch(point.id, { lng: e.target.value })}
                    />
                    <IconButton
                        icon={Trash2}
                        variant={"text"}
                        aria-label={t("createRoute.path.remove", { n: index + 1 })}
                        onClick={() => onChange(value.filter((p) => p.id !== point.id))}
                        className={"mb-1"}
                    />
                </div>
            ))}

            <FieldError message={error} />
            <Button
                variant={"outline"}
                iconLeft={<Plus aria-hidden size={18} />}
                onClick={() => onChange([...value, newPoint()])}
            >
                {t("createRoute.path.add")}
            </Button>
        </fieldset>
    )
}
