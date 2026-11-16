// Shared body scroll lock for all open modals, reference counted by holder id.
const holders = new Set<symbol>()
let saved: { overflow: string; paddingRight: string } | null = null

function lockScroll() {
    const body = document.body
    saved = { overflow: body.style.overflow, paddingRight: body.style.paddingRight }
    // Compensate the vanished scrollbar to avoid layout shift
    const gap = window.innerWidth - document.documentElement.clientWidth
    if (gap > 0 && document.documentElement.clientWidth > 0) {
        const current = parseFloat(getComputedStyle(body).paddingRight) || 0
        body.style.paddingRight = `${current + gap}px`
    }
    body.style.overflow = "hidden"
}

function unlockScroll() {
    if (!saved) return
    document.body.style.overflow = saved.overflow
    document.body.style.paddingRight = saved.paddingRight
    saved = null
}

export function acquireScrollLock(id: symbol) {
    if (holders.has(id)) return
    if (holders.size === 0) lockScroll()
    holders.add(id)
}

export function releaseScrollLock(id: symbol) {
    if (!holders.delete(id)) return
    if (holders.size === 0) unlockScroll()
}
