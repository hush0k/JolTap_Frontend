export const POST_TEXT_LIMIT = 110

export function needsTruncation(text: string, limit = POST_TEXT_LIMIT): boolean {
  return Array.from(text).length > limit
}

// Cuts at a word boundary within the limit and appends an ellipsis.
// A single word longer than the limit is cut hard.
export function truncateText(text: string, limit = POST_TEXT_LIMIT): string {
  if (!needsTruncation(text, limit)) return text
  const chars = Array.from(text)
  const head = chars.slice(0, limit).join('')
  const nextIsBoundary = /\s/.test(chars[limit] ?? '')
  const lastSpace = head.search(/\s\S*$/)
  const cut = nextIsBoundary || lastSpace <= 0 ? head : head.slice(0, lastSpace)
  return `${cut.trimEnd()}…`
}
