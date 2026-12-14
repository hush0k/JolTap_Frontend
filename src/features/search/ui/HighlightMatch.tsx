import { splitMatch } from '../lib/search'

// Wraps the part of the text that matches the query
export function HighlightMatch({ text, term }: { text: string; term: string }) {
  return (
    <>
      {splitMatch(text, term).map((part, i) =>
        part.match ? (
          <mark key={i} className="rounded-xs bg-active-bg px-px text-inherit">
            {part.text}
          </mark>
        ) : (
          <span key={i}>{part.text}</span>
        ),
      )}
    </>
  )
}
