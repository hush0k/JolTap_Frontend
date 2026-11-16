export function clampIndex(index: number, count: number): number {
  if (count <= 0) return 0
  return Math.min(Math.max(index, 0), count - 1)
}

// Slide index from the scroll position of a snap carousel
export function indexFromScroll(scrollLeft: number, slideWidth: number, count: number): number {
  if (slideWidth <= 0) return 0
  return clampIndex(Math.round(scrollLeft / slideWidth), count)
}

export function scrollLeftForIndex(index: number, slideWidth: number, count: number): number {
  return clampIndex(index, count) * slideWidth
}

export function canGoPrev(index: number): boolean {
  return index > 0
}

export function canGoNext(index: number, count: number): boolean {
  return index < count - 1
}
