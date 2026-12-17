import { type ChangeEvent, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ImagePlus, X } from "lucide-react";
import { prepareImage } from "@/shared/lib";
import { FieldError } from "@/shared/ui/Field";
import { type PickError, pickImages } from "../lib/validateImages";

const ACCEPT = "image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif"

type ImagePickerProps = {
    label?: string
    max: number
    // Files chosen so far; they are sent to the backend by the form after the post or route is created
    value: File[]
    onChange: (files: File[]) => void
}

// Object URL lives exactly as long as the tile is shown
function Preview({ file }: { file: File }) {
    const url = useMemo(() => URL.createObjectURL(file), [file])
    useEffect(() => () => URL.revokeObjectURL(url), [url])
    return <img src={url} alt={""} className={"size-full object-cover"} />
}

export function ImagePicker({ label, max, value, onChange }: ImagePickerProps) {
    const { t } = useTranslation("media")
    const inputRef = useRef<HTMLInputElement>(null)
    const [error, setError] = useState<PickError | "convert" | null>(null)
    const [isProcessing, setIsProcessing] = useState(false)

    const handleInput = async (e: ChangeEvent<HTMLInputElement>) => {
        const { accepted, error: problem } = pickImages(Array.from(e.target.files ?? []), max - value.length)
        // Reset so picking the same file again still fires
        e.target.value = ""
        setError(problem)
        if (accepted.length === 0) return
        setIsProcessing(true)
        try {
            // One by one: decoding several big photos at once can exhaust memory on phones
            const ready: File[] = []
            for (const file of accepted) ready.push(await prepareImage(file))
            onChange([...value, ...ready])
        } catch {
            setError("convert")
        } finally {
            setIsProcessing(false)
        }
    }

    return (
        <div className={"flex flex-col gap-2"}>
            {label && <p className={"text-body-sm font-semibold"}>{label}</p>}
            <input ref={inputRef} type={"file"} accept={ACCEPT} multiple onChange={handleInput} className={"hidden"} />

            <ul className={"grid grid-cols-3 gap-2 sm:grid-cols-4"}>
                {value.map((file, index) => (
                    <li
                        key={`${file.name}-${file.size}-${file.lastModified}-${index}`}
                        className={"relative aspect-square overflow-hidden rounded-sm bg-surface-soft"}
                    >
                        <Preview file={file} />
                        <button
                            type={"button"}
                            onClick={() => {
                                setError(null)
                                onChange(value.filter((_, i) => i !== index))
                            }}
                            aria-label={t("media.remove")}
                            className={"absolute right-1 top-1 flex size-7 items-center justify-center rounded-pill bg-scrim text-on-scrim"}
                        >
                            <X aria-hidden size={16} />
                        </button>
                    </li>
                ))}
                {isProcessing && (
                    <li className={"flex aspect-square items-center justify-center rounded-sm bg-surface-soft p-2 text-center text-caption text-ink-muted"}>
                        {t("media.processing")}
                    </li>
                )}
                {value.length < max && !isProcessing && (
                    <li>
                        <button
                            type={"button"}
                            onClick={() => inputRef.current?.click()}
                            className={"flex aspect-square w-full flex-col items-center justify-center gap-1 rounded-sm border border-dashed border-border-strong bg-card text-body-sm text-ink-muted transition-colors hover:bg-ink/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"}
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
