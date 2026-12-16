import { useId, type ReactNode, type SVGAttributes } from 'react'

export type RankLevel = 1 | 2 | 3 | 4 | 5 | 6
export type RankEmblemProps = Omit<SVGAttributes<SVGSVGElement>, 'children'> & {
  level: RankLevel
  // Height in px, the width follows (the emblem is square)
  size?: number
  // Accessible name; the emblem is decorative when omitted
  label?: string
}

// Rank glyphs on a 24x24 grid: pin, mountain, compass, flag, plane, crown
const GLYPHS: Record<RankLevel, ReactNode> = {
  1: <><path d="M12 21s-6-5.5-6-10a6 6 0 0 1 12 0c0 4.5-6 10-6 10z" /><circle cx="12" cy="11" r="2.2" /></>,
  2: <path d="M2.5 19l6.5-11 4.5 7 2.5-3.5 5.5 7.5z" />,
  3: <><circle cx="12" cy="12" r="9" /><path d="M15.8 8.2l-2.2 5.4-5.4 2.2 2.2-5.4z" /></>,
  4: <><path d="M6 21V4" /><path d="M6 5h12l-2.5 4 2.5 4H6z" /></>,
  5: <><path d="M21 3L3 10l7 3 3 7z" /><path d="M10 13l11-10" /></>,
  6: <path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z" />,
}

// Scalloped seal of the top rank
function sealPath(points: number, outer: number, inner: number): string {
  let d = ''
  for (let k = 0; k < points * 2; k++) {
    const angle = (k / (points * 2)) * Math.PI * 2 - Math.PI / 2
    const r = k % 2 ? inner : outer
    d += `${k ? 'L' : 'M'}${(48 + r * Math.cos(angle)).toFixed(1)} ${(48 + r * Math.sin(angle)).toFixed(1)}`
  }
  return `${d}Z`
}
const SEAL = sealPath(14, 47, 41)

// Round rank badge: every level has its own hue and glyph, the top rank is a gold seal.
export function RankEmblem({ level, size = 32, label, ...props }: RankEmblemProps) {
  const id = useId()
  const top = level === 6
  const ink = top ? 'var(--jt-rank-6-ink)' : 'white'
  return (
    <svg
      {...props}
      viewBox="0 0 96 96"
      width={size}
      height={size}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
      className={`shrink-0 ${props.className ?? ''}`}
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: `var(--jt-rank-${level}-a)` }} />
          <stop offset="1" style={{ stopColor: `var(--jt-rank-${level}-b)` }} />
        </linearGradient>
      </defs>
      {top ? (
        <>
          <path d={SEAL} fill={`url(#${id})`} stroke="var(--jt-rank-6-edge)" strokeWidth="1.5" strokeLinejoin="round" />
          <circle cx="48" cy="48" r="33" fill="none" stroke="var(--jt-rank-6-shine)" strokeWidth="2.5" opacity=".9" />
        </>
      ) : (
        <>
          <circle cx="48" cy="48" r="46" fill={`url(#${id})`} />
          <circle cx="48" cy="48" r="38.5" fill="none" stroke="white" strokeOpacity={0.25 + level * 0.08} strokeWidth={level > 3 ? 3.5 : 2} />
        </>
      )}
      <g
        transform="translate(20.4 20.4) scale(2.3)"
        fill={ink}
        fillOpacity=".2"
        stroke={ink}
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {GLYPHS[level]}
      </g>
    </svg>
  )
}
