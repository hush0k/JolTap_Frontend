import { type ChangeEvent, useRef } from "react";
import { useTranslation } from "react-i18next";
import { ImagePlus, Loader2, RotateCw, X } from "lucide-react";
import { FieldError } from "@/shared/ui/Field";
import { useImageUploads } from "../model/useImageUploads";
import type { UploadedImage } from "../model/types";

const ACCEPT = "image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif"

type ImageUploaderProps = {
    label?: string
    max: number
    // Called with the successfully uploaded images, in picking order
    onChange: (images: UploadedImage[]) => void
    // Called when uploads start or finish, so the form can block submit
    onBusyChange?: (busy: boolean) => void
}

export function ImageUploader({ label, max, onChange, onBusyChange }: ImageUploaderProps) {
    const { t } = useTranslation("media")
    const inputRef = useRef<HTMLInputElement>(null)
    const { items, error, add, remove, retry } = useImageUploads({ max, onChange, onBusyChange })

    const handleInput = (e: ChangeEvent<HTMLInputElement>) => {
        add(Array.from(e.target.files ?? []))
        // Reset so picking the same file again still fires
        e.target.value = ""
    }

    return (
        <div className={"flex flex-col gap-2"}>
            {label && <p className={"text-body-sm font-semibold"}>{label}</p>}
            <input ref={inputRef} type={"file"} accept={ACCEPT} multiple onChange={handleInput} className={"hidden"} />

            <ul className={"grid grid-cols-3 gap-2 sm:grid-cols-4"}>
                {items.map((item) => (
                    <li key={item.key} className={"relative aspect-square overflow-hidden rounded-sm bg-surface-soft"}>
                        <img src={item.preview} alt={""} className={"size-full object-cover"} />
                        {item.status === "uploading" && (
                            <span className={"absolute inset-0 flex items-center justify-center bg-scrim"} role={"status"}>
                                <Loader2 aria-label={t("media.uploading")} className={"animate-spin text-on-primary"} />
                            </span>
                        )}
                        {item.status === "error" && (
                            <button
                                type={"button"}
                                onClick={() => retry(item.key)}
                                aria-label={t("media.retry")}
                                className={"absolute inset-0 flex items-center justify-center bg-scrim text-on-primary"}
                            >
                                <RotateCw aria-hidden size={22} />
                            </button>
                        )}
                        <button
                            type={"button"}
                            onClick={() => remove(item.key)}
                            aria-label={t("media.remove")}
                            className={"absolute right-1 top-1 flex size-7 items-center justify-center rounded-pill bg-scrim text-on-primary"}
                        >
                            <X aria-hidden size={16} />
                        </button>
                    </li>
                ))}
                {items.length < max && (
                    <li>
                        <button
                            type={"button"}
                            onClick={() => inputRef.current?.click()}
                            className={"flex aspect-square w-full flex-col items-center justify-center gap-1 rounded-sm border border-dashed border-border-strong bg-card text-body-sm text-ink-muted transition-colors hover:bg-surface-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"}
                        >
                            <ImagePlus aria-hidden size={24} />
                            {t("media.add")}
                        </button>
                    </li>
                )}
            </ul>

            <p className={"text-caption text-ink-muted"}>{t("media.hint", { max })}</p>
            <FieldError message={error ? t(`media.errors.${error}`, { max }) : undefined} />
        </div>
    )
}
