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

// Left half of the wreath: leaves along an arc that hugs the shield from the bottom tip upwards
function wreathLeaves(count: number): Leaf[] {
  const [cx, cy, rx, ry] = [48, 58, 54, 60]
  const from = 98
  const to = 168
  return Array.from({ length: count }, (_, i) => {
    const phi = rad(count === 1 ? from : from + ((to - from) * i) / (count - 1))
    const tangent = Math.atan2(ry * Math.cos(phi), -rx * Math.sin(phi))
    return {
      x: cx + rx * Math.cos(phi),
      y: cy + ry * Math.sin(phi),
      // leaf follows the arc and leans outwards
      angle: (tangent * 180) / Math.PI - 28,
      len: 11,
      wide: 4.6,
    }
  })
}

// Left wing: two layers of feathers fanning out from the shoulder
function wingFeathers(): Leaf[] {
  const pivot = { x: 8, y: 52 }
  const layers = [
    { n: 6, from: 56, to: -22, len: [78, 46], wide: 6 },
    { n: 5, from: 44, to: -12, len: [52, 34], wide: 5.5 },
    { n: 4, from: 32, to: -2, len: [30, 20], wide: 4.5 },
  ]
  return layers.flatMap(({ n, from, to, len, wide }) =>
    Array.from({ length: n }, (_, i) => {
      const t = n === 1 ? 0 : i / (n - 1)
      const theta = rad(180 + from + (to - from) * t)
      const l = len[0] + (len[1] - len[0]) * t
      return {
        x: pivot.x + (Math.cos(theta) * l) / 2,
        y: pivot.y + (Math.sin(theta) * l) / 2,
        angle: (theta * 180) / Math.PI,
        len: l / 2,
        wide,
      }
    }),
  )
}

function Leaves({ leaves, className }: { leaves: Leaf[]; className: string }) {
  return (
    <g className={className} strokeWidth="1" strokeLinejoin="round">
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
  const wings = level === 6 ? wingFeathers() : null
  return (
    <span className={`relative inline-block aspect-[96/112] shrink-0 ${className}`} style={size ? { width: size } : undefined}>
      <svg {...props} viewBox="0 0 96 112" width="100%" height="100%" aria-hidden focusable="false" className="overflow-visible">
        {wings ? (
          <>
            <Leaves leaves={wings} className={FILL[state]} />
            <g transform={MIRROR}>
              <Leaves leaves={wings} className={FILL[state]} />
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
