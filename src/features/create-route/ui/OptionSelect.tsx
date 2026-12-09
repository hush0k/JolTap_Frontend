import { useTranslation } from "react-i18next";
import { Select } from "@/shared/ui/Select";

type OptionSelectProps = {
    label: string
    // Enum group in locales: createRoute.enums.<group>.<VALUE>
    group: string
    values: readonly string[]
    value: string
    onChange: (value: string) => void
}

// Select over a backend enum; nothing chosen by default because every enum field is optional
export function OptionSelect({ label, group, values, value, onChange }: OptionSelectProps) {
    const { t } = useTranslation("createRoute")
    return (
        <Select
            label={label}
            placeholder={t("createRoute.choose")}
            options={values.map((v) => ({ value: v, label: t(`createRoute.enums.${group}.${v}`, { defaultValue: v }) }))}
            value={value}
            onChange={(e) => onChange(e.target.value)}
        />
    )
}
