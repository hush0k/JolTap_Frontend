import { useState } from 'react'
import { initialsOf } from '../lib/formatUser'

type UserAvatarProps = {
  src: string | null
  name: string
  // Tailwind size + text classes, e.g. "size-11 text-[17px]"
  className: string
}

// Internal to the slice: shared Avatar has no 44/72 sizes.
export function UserAvatar({ src, name, className }: UserAvatarProps) {
  // Remember which src failed, so a new src gets a fresh attempt.
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const showImage = Boolean(src) && src !== failedSrc

  return (
    <span
      role="img"
      aria-label={name}
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-pill font-semibold ${
        showImage ? 'bg-surface-soft' : 'bg-active-bg text-active-ink'
      } ${className}`}
    >
      {showImage ? (
        <img src={src ?? undefined} alt="" onError={() => setFailedSrc(src)} className="size-full object-cover" />
      ) : (
        <span aria-hidden>{initialsOf(name)}</span>
      )}
    </span>
  )
}
