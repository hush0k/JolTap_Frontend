import { useId, type ReactNode } from 'react'
import { achievementArt, achievementTier, type AchievementGlyph } from '../lib/achievementArt'

export type AchievementBadgeProps = {
  achievementId: string
  // Backend level 1..4: bronze, silver, gold, diamond
  level?: number | null
  // Grey medal for achievements that are not earned yet
  locked?: boolean
  // Height in px
  size?: number
  className?: string
}

// Glyphs on a 24x24 grid
const GLYPHS: Record<AchievementGlyph, ReactNode> = {
  pencil: <><path d="M4 20l1.2-4.8L16.5 3.9a1.9 1.9 0 0 1 2.7 0l.9.9a1.9 1.9 0 0 1 0 2.7L8.8 18.8z" /><path d="M14 6.5l3.5 3.5" /></>,
  book: <><path d="M3 5h7a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H3z" /><path d="M21 5h-7a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h7z" /></>,
  camera: <><path d="M4 7h3l1.5-2h7L17 7h3v12H4z" /><circle cx="12" cy="13" r="3.2" /></>,
  nib: <><path d="M12 3l5 10-5 8-5-8z" /><path d="M12 13v8" /><circle cx="12" cy="10.5" r="1.2" /></>,
  signpost: <><path d="M12 3v18" /><path d="M5 5h11l3 3-3 3H5z" /><path d="M19 13H9l-3 3 3 3h10" /></>,
  route: <><circle cx="6" cy="19" r="2" /><circle cx="18" cy="5" r="2" /><path d="M8 19h5a4 4 0 0 0 0-8h-2a4 4 0 0 1 0-6h5" /></>,
  map: <><path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z" /><path d="M9 4v14M15 6v14" /></>,
  rosette: <><circle cx="12" cy="9" r="5.5" /><path d="M9 13.5L8 21l4-2.5 4 2.5-1-7.5" /></>,
  bubble: <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />,
  bubbles: <><path d="M4 4h11a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H9l-3 3v-3H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z" /><path d="M18 9h2a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-1v3l-3-3h-5" /></>,
  megaphone: <><path d="M3 10v4h3l8 4V6L6 10z" /><path d="M17 9a4 4 0 0 1 0 6" /><path d="M6 14l1 5h3" /></>,
  heart: <path d="M12 20.5s-8-4.9-8-11A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5c0 6.1-8 11-8 11z" />,
  thumb: <><path d="M7 11v9H4v-9z" /><path d="M7 11l4-7a2 2 0 0 1 2.5 2.6L12.8 9H19a2 2 0 0 1 2 2.3l-1.2 6.5A2 2 0 0 1 17.8 20H7" /></>,
  flame: <path d="M12 3c1 3.5 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-6 1-9z" />,
  star: <path d="M12 3l2.6 5.6 6.1.8-4.5 4.2 1.1 6L12 16.7 6.7 19.6l1.1-6L3.3 9.4l6.1-.8z" />,
  sprout: <><path d="M12 21v-8" /><path d="M12 13c0-4-3-6-7-6 0 4 3 6 7 6z" /><path d="M12 13c0-3 2-5 6-5 0 3-2 5-6 5z" /></>,
  trend: <><path d="M3 17l6-6 4 4 8-8" /><path d="M15 7h6v6" /></>,
  suitcase: <><path d="M4 8h16v12H4z" /><path d="M9 8V5h6v3" /><path d="M4 13h16" /></>,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18" /><path d="M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18" /></>,
  trophy: <path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3M12 14v4M8 21h8M9 18h6" />,
  award: <><circle cx="12" cy="9" r="5.5" /><path d="M9 13.5L8 21l4-2.5 4 2.5-1-7.5" /></>,
}

// Medal: the ring metal is the level, the disc hue is the category, the glyph is unique per achievement.
export function AchievementBadge({ achievementId, level, locked = false, size = 56, className = '' }: AchievementBadgeProps) {
  const id = useId()
  const { category, glyph } = achievementArt(achievementId)
  const tier = achievementTier(level)
  const ring = locked ? 'locked' : String(tier)
  const ringA = `var(--jt-medal-${ring}-a)`
  const ringB = `var(--jt-medal-${ring}-b)`
  const discA = locked ? 'var(--jt-medal-locked-in-a)' : `var(--jt-ach-${category}-a)`
  const discB = locked ? 'var(--jt-medal-locked-in-b)' : `var(--jt-ach-${category}-b)`
  return (
    <svg
      viewBox="0 0 96 104"
      height={size}
      width={(size * 96) / 104}
      aria-hidden="true"
      focusable="false"
      className={`shrink-0 ${className}`}
    >
      <defs>
        <linearGradient id={`${id}o`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: ringA }} />
          <stop offset="1" style={{ stopColor: ringB }} />
        </linearGradient>
        <linearGradient id={`${id}i`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: discA }} />
          <stop offset="1" style={{ stopColor: discB }} />
        </linearGradient>
      </defs>
      {tier >= 2 && (
        <>
          <path d="M30 70 L22 98 L34 92 L40 100 L46 74 Z" style={{ fill: ringB }} />
          <path d="M66 70 L74 98 L62 92 L56 100 L50 74 Z" style={{ fill: ringA }} />
        </>
      )}
      <circle cx="48" cy="46" r="40" fill={`url(#${id}o)`} />
      <circle cx="48" cy="46" r="32" fill={`url(#${id}i)`} />
      <circle cx="48" cy="46" r="32" fill="none" stroke="white" strokeOpacity=".35" strokeWidth="1.2" />
      <path d="M20 38 A30 30 0 0 1 60 16" fill="none" stroke="white" strokeOpacity=".45" strokeWidth="3" strokeLinecap="round" />
      <g
        transform="translate(31.8 29.8) scale(1.35)"
        fill="white"
        fillOpacity=".13"
        stroke="white"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {GLYPHS[glyph]}
      </g>
      {tier === 4 && !locked && (
        <>
          <path d="M82 14l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="white" />
          <path d="M12 24l1.5 3.5L17 29l-3.5 1.5L12 34l-1.5-3.5L7 29l3.5-1.5z" fill="white" opacity=".85" />
        </>
      )}
    </svg>
  )
}
