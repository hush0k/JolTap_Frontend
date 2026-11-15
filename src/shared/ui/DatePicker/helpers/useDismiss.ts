import { type RefObject, useEffect } from "react";

// Закрывает слой по клику снаружи и по Escape
export function useDismiss(ref: RefObject<HTMLElement | null>, open: boolean, onDismiss: (reason: "outside" | "escape") => void) {
    useEffect(() => {
        if (!open) return

        const handlePointer = (event: PointerEvent) => {
            if (!ref.current?.contains(event.target as Node)) onDismiss("outside")
        }
        const handleKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") onDismiss("escape")
        }

        document.addEventListener("pointerdown", handlePointer)
        document.addEventListener("keydown", handleKey)
        return () => {
            document.removeEventListener("pointerdown", handlePointer)
            document.removeEventListener("keydown", handleKey)
        }
    }, [ref, open, onDismiss])
}
