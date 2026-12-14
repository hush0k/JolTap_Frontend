import { useState } from 'react'

const palette = ['bg-primary text-on-primary', 'bg-active-bg text-active-ink', 'bg-surface-soft text-ink']

const hash = (value: string) => Array.from(value).reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 0)

const initialsOf = (name: string) =>
  name.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((w) => Array.from(w)[0]).join('').toUpperCase()

type PersonAvatarProps = { name: string; src: string | null; className: string }

// Rounded square, as in the search mockup (the shared Avatar is a circle)
export function PersonAvatar({ name, src, className }: PersonAvatarProps) {
  const [failed, setFailed] = useState(false)
  const showImage = Boolean(src) && !failed
  return (
    <span
      aria-hidden
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden font-semibold ${
        showImage ? 'bg-surface-soft' : palette[hash(name) % palette.length]
      } ${className}`}
    >
      {showImage ? (
        <img src={src ?? undefined} alt="" onError={() => setFailed(true)} className="size-full object-cover" />
      ) : (
        initialsOf(name)
      )}
    </span>
  )
}
