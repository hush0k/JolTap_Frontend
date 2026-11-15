import { IoAdd, IoCameraOutline, IoPencil } from "react-icons/io5";

type AvatarPickerProps = {
    preview: string | null
    chooseLabel: string
    changeLabel: string
    onClick: () => void
    className?: string
}

// Большой круг выбора аватара: пунктир + камера, после выбора — превью и карандаш
export function AvatarPicker({ preview, chooseLabel, changeLabel, onClick, className = "" }: AvatarPickerProps) {
    const badge = "absolute right-2 bottom-2 flex size-11 items-center justify-center rounded-full shadow-raised"

    return (
        <button
            type={"button"}
            onClick={onClick}
            aria-label={preview ? changeLabel : chooseLabel}
            className={`relative size-40 shrink-0 rounded-full transition-transform duration-200 active:scale-95 sm:size-48 lg:size-40 ${className}`}
        >
            {preview ? (
                <img src={preview} alt="" className={"size-full rounded-full bg-sand-100 object-cover"} />
            ) : (
                <span className={"flex size-full flex-col items-center justify-center gap-2 rounded-full border-2 border-dashed border-border-strong bg-surface text-ink-muted"}>
                    <IoCameraOutline size={36} className={"text-ink"} />
                    <span className={"text-body-sm font-semibold"}>{chooseLabel}</span>
                </span>
            )}

            {preview ? (
                <span className={`${badge} bg-surface text-ink`}>
                    <IoPencil size={18} />
                </span>
            ) : (
                <span className={`${badge} bg-accent text-on-accent`}>
                    <IoAdd size={24} />
                </span>
            )}
        </button>
    )
}
