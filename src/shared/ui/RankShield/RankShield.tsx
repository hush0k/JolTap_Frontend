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

// Leaf pairs of the laurel wreath under the shield: ranks 4 and 5 (rank 6 has wings instead)
const WREATH_PAIRS: Partial<Record<RankShieldLevel, number>> = { 4: 4, 5: 6 }
const rad = (deg: number) => (deg * Math.PI) / 180

type Leaf = { x: number; y: number; angle: number; len: number; wide: number }

// Left half of the wreath: overlapping leaves along an arc that hugs the shield from the tip upwards
function wreathLeaves(count: number): Leaf[] {
  const [cx, cy, rx, ry] = [48, 58, 49, 56]
  const from = 96
  const to = 166
  const len = count > 4 ? 11.5 : 15
  const wide = count > 4 ? 5.2 : 6.4
  return Array.from({ length: count }, (_, i) => {
    const phi = rad(from + ((to - from) * i) / (count - 1))
    const tangent = Math.atan2(ry * Math.cos(phi), -rx * Math.sin(phi))
    return {
      x: cx + rx * Math.cos(phi),
      y: cy + ry * Math.sin(phi),
      // leaf follows the arc and leans slightly outwards
      angle: (tangent * 180) / Math.PI - 16,
      len,
      wide,
    }
  })
}

// Left wing: one silhouette with a scalloped feather edge, feather seams and a covert row
const WING =
  'M6 52C-4 38-14 12-42-2A9 9 0 0 0-47 17A9 9 0 0 0-43 34A9 9 0 0 0-34 48A9 9 0 0 0-21 59A9 9 0 0 0-5 65C1 63 5 58 6 52Z'
const WING_COVERT = 'M6 50C-2 40-10 24-30 12A7 7 0 0 0-33 24A7 7 0 0 0-28 35A7 7 0 0 0-20 44A7 7 0 0 0-8 52Z'
const WING_SEAMS = 'M6 52L-45 10M6 52L-45 26M6 52L-39 41M6 52L-28 53M6 52L-14 62'

function Wing({ className }: { className: string }) {
  return (
    <g strokeLinejoin="round" strokeLinecap="round" transform="translate(6 52) scale(1.2) translate(-6 -52)">
      <path d={WING} className={className} />
      <path d={WING_SEAMS} fill="none" className="stroke-card" strokeWidth="1.4" strokeOpacity=".7" />
      <path d={WING_COVERT} className={`${className} stroke-card`} strokeWidth="1.4" />
    </g>
  )
}

function Leaves({ leaves, className }: { leaves: Leaf[]; className: string }) {
  return (
    <g className={className} strokeWidth="1.2" strokeLinejoin="round">
      {leaves.map((l, i) => (
        <ellipse
          key={i}
          cx={l.x}
          cy={l.y}
          rx={l.len}
          ry={l.wide}
          transform={`rotate(${l.angle} ${l.x} ${l.y})`}
          className="stroke-card"
        />
      ))}
    </g>
  )
}

const MIRROR = 'translate(96 0) scale(-1 1)'

// Shield rank badge used on the ranks screen; colours come from tokens only.
// Ranks 1-3 carry dots inside, ranks 4-5 a laurel wreath around the bottom, rank 6 angel wings.
export function RankShield({ level, state, size, className = '', ...props }: RankShieldProps) {
  const locked = state === 'locked'
  const pairs = WREATH_PAIRS[level]
  const wreath = pairs ? wreathLeaves(pairs) : null
  return (
    <span className={`relative inline-block aspect-[96/112] shrink-0 ${className}`} style={size ? { width: size } : undefined}>
      <svg {...props} viewBox="0 0 96 112" width="100%" height="100%" aria-hidden focusable="false" className="overflow-visible">
        {level === 6 ? (
          <>
            <Wing className={FILL[state]} />
            <g transform={MIRROR}>
              <Wing className={FILL[state]} />
            </g>
          </>
        ) : null}
        {wreath ? (
          <>
            <Leaves leaves={wreath} className={FILL[state]} />
            <g transform={MIRROR}>
              <Leaves leaves={wreath} className={FILL[state]} />
            </g>
          </>
        ) : null}
        <path d="M48 4L88 18v38c0 26-18 42-40 52C26 98 8 82 8 56V18z" className={FILL[state]} />
        <path
          d="M48 12L81 24v32c0 21-14 35-33 44C29 91 15 77 15 56V24z"
          fill="none"
          className="stroke-card"
          strokeOpacity=".45"
          strokeWidth="2"
        />
        <g transform="translate(24 24)" className="text-card" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
          {GLYPHS[level]}
        </g>
        {level <= 3 ? (
          <g className="fill-card">
            {Array.from({ length: level }, (_, i) => (
              <circle key={i} cx={48 + (i - (level - 1) / 2) * 9} cy="88" r="2.6" />
            ))}
          </g>
        ) : null}
      </svg>
      {locked ? (
        <span className="absolute -bottom-0.5 -right-1 flex size-[30%] items-center justify-center rounded-full bg-card text-ink-muted shadow-soft">
          <Lock className="size-1/2" strokeWidth={2.25} aria-hidden />
        </span>
      ) : null}
    </span>
  )
}
