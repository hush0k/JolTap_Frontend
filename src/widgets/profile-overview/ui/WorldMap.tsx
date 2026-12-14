import { useMemo } from 'react'
import { WORLD_COLS, WORLD_ROWS, worldDots } from '../lib/worldDots'

const STEP = 10

// Dotted world map; the visited countries are highlighted
export function WorldMap({ visited, label }: { visited: string[]; label: string }) {
  const dots = useMemo(() => worldDots(visited), [visited])
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`0 0 ${WORLD_COLS * STEP} ${WORLD_ROWS * STEP}`}
      className="h-auto w-full"
    >
      {dots.map(({ row, col, visited: on }) => (
        <circle
          key={`${row}:${col}`}
          cx={col * STEP + STEP / 2}
          cy={row * STEP + STEP / 2}
          r={on ? 4.2 : 2.6}
          className={on ? 'fill-primary' : 'fill-border-strong'}
        />
      ))}
    </svg>
  )
}
