import { type RefObject, useLayoutEffect, useState } from "react";

export type Placement = {
    // Открываем вверх, если снизу не хватает места
    up: boolean
    // Прижимаем к правому краю поля, если справа не хватает места
    alignRight: boolean
}

const VIEWPORT_GAP = 16

// Считает, куда раскрыть поповер относительно его родителя-поля (только для экранов sm+)
export function usePopoverPlacement(popoverRef: RefObject<HTMLElement | null>, open: boolean) {
    const [placement, setPlacement] = useState<Placement>({ up: false, alignRight: false })

    useLayoutEffect(() => {
        if (!open) return
        const anchor = popoverRef.current?.parentElement?.getBoundingClientRect()
        const popover = popoverRef.current?.getBoundingClientRect()
        if (!anchor || !popover) return

        const spaceBelow = window.innerHeight - anchor.bottom
        const spaceAbove = anchor.top
        setPlacement({
            up: spaceBelow < popover.height + VIEWPORT_GAP && spaceAbove > spaceBelow,
            alignRight: anchor.left + popover.width > window.innerWidth - VIEWPORT_GAP,
        })
    }, [popoverRef, open])

    return placement
}
