import { useTranslation } from "react-i18next";
import { ImageUploader } from "@/entities/media";
import { Textarea } from "@/shared/ui/Textarea";
import { ROUTE_DESCRIPTION_MAX, ROUTE_MAX_IMAGES, type RouteFormData } from "../model/types";

type DetailsStepProps = {
    value: RouteFormData
    onChange: (change: Partial<RouteFormData>) => void
    onBusyChange: (busy: boolean) => void
}

export function DetailsStep({ value, onChange, onBusyChange }: DetailsStepProps) {
    const { t } = useTranslation("createRoute")
    return (
        <div className={"flex flex-col gap-4"}>
            <Textarea
                label={t("createRoute.description")}
                optional
                rows={7}
                placeholder={t("createRoute.descriptionPlaceholder")}
                value={value.description}
                maxLength={ROUTE_DESCRIPTION_MAX}
                onChange={(e) => onChange({ description: e.target.value })}
            />
            <ImageUploader
                label={t("createRoute.photos")}
                max={ROUTE_MAX_IMAGES}
                onChange={(images) => onChange({ images })}
                onBusyChange={onBusyChange}
            />
        </div>
    )
}
