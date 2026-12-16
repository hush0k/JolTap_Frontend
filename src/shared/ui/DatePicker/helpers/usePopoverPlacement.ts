import { type RefObject, useLayoutEffect, useState } from "react";

export type Placement = {
    // Открываем вверх, если снизу не хватает места
    up: boolean
    // Прижимаем к правому краю поля, если справа не хватает места
    alignRight: boolean
}

const VIEWPORT_GAP = 16

// The box that clips the popover: the nearest scrolling ancestor (e.g. a modal panel) limited to the viewport
function clippingBounds(element: HTMLElement | null) {
    const bounds = { top: 0, left: 0, right: window.innerWidth, bottom: window.innerHeight }
    for (let node = element?.parentElement; node; node = node.parentElement) {
        const { overflowX, overflowY } = getComputedStyle(node)
        if (/(auto|scroll|hidden)/.test(overflowX + overflowY)) {
            const rect = node.getBoundingClientRect()
            return {
                top: Math.max(bounds.top, rect.top), left: Math.max(bounds.left, rect.left),
                right: Math.min(bounds.right, rect.right), bottom: Math.min(bounds.bottom, rect.bottom),
            }
        }
    }
    return bounds
}

// Считает, куда раскрыть поповер относительно его родителя-поля (только для экранов sm+)
export function usePopoverPlacement(popoverRef: RefObject<HTMLElement | null>, open: boolean) {
    const [placement, setPlacement] = useState<Placement>({ up: false, alignRight: false })

    useLayoutEffect(() => {
        if (!open) return
        const anchor = popoverRef.current?.parentElement?.getBoundingClientRect()
        const popover = popoverRef.current?.getBoundingClientRect()
        if (!anchor || !popover) return

        const bounds = clippingBounds(popoverRef.current)
        const spaceBelow = bounds.bottom - anchor.bottom
        const spaceAbove = anchor.top - bounds.top
        setPlacement({
            up: spaceBelow < popover.height + VIEWPORT_GAP && spaceAbove > spaceBelow,
            alignRight: anchor.left + popover.width > bounds.right - VIEWPORT_GAP,
        })
    }, [popoverRef, open])

    return placement
}
