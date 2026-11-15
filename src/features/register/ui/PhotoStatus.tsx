import { IoCheckmarkCircle } from "react-icons/io5";

// Статус успеха — всегда иконка + слово
export function PhotoStatus({ text }: { text: string }) {
    return (
        <p role="status" className={"flex items-center gap-1.5 font-semibold text-success"}>
            <IoCheckmarkCircle size={20} aria-hidden />
            {text}
        </p>
    )
}
