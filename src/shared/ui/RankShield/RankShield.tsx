import type { ReactNode, SVGAttributes } from 'react'
import { Lock } from 'lucide-react'

export type RankShieldLevel = 1 | 2 | 3 | 4 | 5 | 6
export type RankShieldState = 'current' | 'open' | 'locked'
export type RankShieldProps = Omit<SVGAttributes<SVGSVGElement>, 'children'> & {
  level: RankShieldLevel
  // current: full colour, open: earned earlier (softer), locked: grey with a padlock
  state: RankShieldState
  // Width in px, the height follows (shield is 96x112); without it the caller sizes it with className
  size?: number
  className?: string
}

// Glyphs on a 48x48 grid centred in the shield: chevron, compass, magnifier with a star, flag, mountains, crown
const GLYPHS: Record<RankShieldLevel, ReactNode> = {
  1: <path d="M14 20l10 9 10-9" />,
  2: (
    <>
      <circle cx="24" cy="24" r="13" />
      <path d="M29 19l-3 8-8 3 3-8z" />
    </>
  ),
  3: (
    <>
      <circle cx="22" cy="22" r="12" />
      <path d="M31 31l9 9" />
      <path d="M22 16l1.9 4 4.3.5-3.2 2.9.9 4.3-3.9-2.2-3.9 2.2.9-4.3-3.2-2.9 4.3-.5z" fill="currentColor" />
    </>
  ),
  4: <path d="M15 40V10M15 12h20l-4 7 4 7H15" fill="currentColor" />,
  5: (
    <>
      <path d="M6 38L19 14l7 11 4-6 12 19z" />
      <path d="M13 12l3-5 3 5" />
    </>
  ),
  6: <path d="M6 36l-2-20 11 9 9-14 9 14 11-9-2 20z" fill="currentColor" />,
}

const FILL: Record<RankShieldState, string> = {
  current: 'fill-primary',
  open: 'fill-primary opacity-60',
  locked: 'fill-ink-muted opacity-35',
}

// Shield rank badge used on the ranks screen; colours come from tokens only.
export function RankShield({ level, state, size, className = '', ...props }: RankShieldProps) {
  const locked = state === 'locked'
  return (
    <span className={`relative inline-block aspect-[96/112] shrink-0 ${className}`} style={size ? { width: size } : undefined}>
      <svg {...props} viewBox="0 0 96 112" width="100%" height="100%" aria-hidden focusable="false">
        <path
          d="M48 4L88 18v38c0 26-18 42-40 52C26 98 8 82 8 56V18z"
          className={FILL[state]}
        />
        <path
          d="M48 12L81 24v32c0 21-14 35-33 44C29 91 15 77 15 56V24z"
          fill="none"
          className="stroke-card"
          strokeOpacity=".45"
          strokeWidth="2"
        />
        <g transform="translate(24 24) scale(1)" className="text-card" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
          {GLYPHS[level]}
        </g>
        <g className="fill-card">
          {Array.from({ length: level }, (_, i) => (
            <circle key={i} cx={48 + (i - (level - 1) / 2) * 9} cy="88" r="2.6" />
          ))}
        </g>
      </svg>
      {locked ? (
        <span className="absolute -bottom-0.5 -right-1 flex size-[30%] items-center justify-center rounded-full bg-card text-ink-muted shadow-soft">
          <Lock className="size-1/2" strokeWidth={2.25} aria-hidden />
        </span>
      ) : null}
    </span>
  )
}
