import { type ChangeEvent, type DragEvent, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { AVATAR_MAX_SIDE, prepareImage } from "@/shared/lib";
import { Button } from "@/shared/ui/Button";
import { FieldError } from "@/shared/ui/Field";
import type { PhotoData } from "../model/types";
import { AvatarPicker } from "./AvatarPicker";
import { PhotoStatus } from "./PhotoStatus";
import { StepHeading } from "./StepHeading";

type PhotoStepProps = {
    value: PhotoData | null
    onChange: (value: PhotoData) => void
    onNext: () => void
}

// The browser turns any of these into a light JPEG before upload (see prepareImage)
const ACCEPT = "image/jpeg,image/png,image/webp,image/avif,image/heic,image/heif,.heic,.heif,.avif,.webp"
const MAX_SIZE = 10 * 1024 * 1024

type PhotoError = "type" | "size" | "convert"

function getPhotoError(file: File): PhotoError | null {
    const isImage = file.type.startsWith("image/") || /\.(heic|heif|avif|webp)$/i.test(file.name)
    if (!isImage) return "type"
    if (file.size > MAX_SIZE) return "size"
    return null
}

function readAsDataUrl(file: File) {
    return new Promise<string>((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(String(reader.result))
        reader.onerror = () => reject(reader.error)
        reader.readAsDataURL(file)
    })
}

export function PhotoStep({ value, onChange, onNext }: PhotoStepProps) {
    const { t } = useTranslation("register")
    const inputRef = useRef<HTMLInputElement>(null)
    const [error, setError] = useState<PhotoError | null>(null)
    const [isDragging, setIsDragging] = useState(false)
    const [isProcessing, setIsProcessing] = useState(false)

    const openPicker = () => inputRef.current?.click()

    const acceptFile = async (file: File | undefined) => {
        if (!file) return
        const nextError = getPhotoError(file)
        setError(nextError)
        if (nextError) return
        setIsProcessing(true)
        try {
            const ready = await prepareImage(file, AVATAR_MAX_SIDE)
            onChange({ file: ready, preview: await readAsDataUrl(ready) })
        } catch {
            setError("convert")
        } finally {
            setIsProcessing(false)
        }
    }

    const handleInput = (e: ChangeEvent<HTMLInputElement>) => {
        void acceptFile(e.target.files?.[0])
        // Сбрасываем, чтобы повторный выбор того же файла тоже срабатывал
        e.target.value = ""
    }

    const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault()
        setIsDragging(true)
    }

    const handleDrop = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault()
        setIsDragging(false)
        void acceptFile(e.dataTransfer.files[0])
    }

    return (
        <div className={"flex flex-col gap-5 md:gap-6"}>
            <StepHeading title={t("photo.title")} subtitle={t("photo.subtitle")} />

            <input ref={inputRef} type={"file"} accept={ACCEPT} onChange={handleInput} className={"hidden"} />

            {/* На телефоне — круг по центру; на компьютере — белая карточка-зона для перетаскивания */}
            <div
                onDragOver={handleDragOver}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`flex flex-col items-center gap-4 text-center transition-shadow lg:flex-row lg:rounded-md lg:bg-surface lg:shadow-card lg:gap-6 lg:p-6 lg:text-left ${isDragging ? "lg:ring-2 lg:ring-primary" : ""}`}
            >
                <AvatarPicker
                    preview={value?.preview ?? null}
                    chooseLabel={t("photo.choose")}
                    changeLabel={t("photo.change")}
                    onClick={openPicker}
                />

                <div className={"flex flex-col items-center gap-2 lg:items-start"}>
                    <p className={"hidden text-title lg:block"}>
                        {isDragging ? t("photo.dropActive") : t("photo.dropTitle")}
                    </p>
                    <p className={"hidden text-ink-muted lg:block"}>{t("photo.dropText")}</p>
                    <p className={"text-body-sm text-ink-muted lg:hidden"}>{t("photo.hint")}</p>
                    {isProcessing && <PhotoStatus text={t("photo.processing")} />}
                    {value && !error && !isProcessing && <PhotoStatus text={t("photo.added")} />}
                    <FieldError message={error ? t(`photo.errors.${error}`) : undefined} />
                </div>
            </div>

            <div className={"flex flex-col gap-2"}>
                {value ? (
                    <>
                        <Button fit={"full"} size={"lg"} disabled={isProcessing} onClick={onNext}>{t("next")}</Button>
                        <Button fit={"full"} size={"lg"} variant={"text"} onClick={openPicker}>
                            {t("photo.chooseAnother")}
                        </Button>
                    </>
                ) : (
                    <>
                        <Button fit={"full"} size={"lg"} onClick={openPicker}>{t("photo.upload")}</Button>
                        <Button fit={"full"} size={"lg"} variant={"text"} onClick={onNext}>
                            {t("photo.skip")}
                        </Button>
                    </>
                )}
            </div>
        </div>
    )
}
