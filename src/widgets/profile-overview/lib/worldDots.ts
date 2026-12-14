// Rough dotted world map: 64 columns (~5.6° of longitude) x 26 rows (~5.3° of latitude).
// Each row lists inclusive [from, to] column spans of land.
export const WORLD_COLS = 64
export const WORLD_ROWS = 26

const LAND: [number, number][][] = [
  [[8, 17], [20, 27]],
  [[4, 18], [20, 27], [36, 50]],
  [[3, 24], [32, 58]],
  [[3, 22], [31, 58]],
  [[4, 21], [30, 59]],
  [[5, 21], [29, 59]],
  [[6, 20], [30, 59]],
  [[7, 19], [30, 58]],
  [[8, 19], [29, 56]],
  [[9, 18], [29, 55]],
  [[10, 16], [29, 52]],
  [[11, 15], [29, 40], [42, 51]],
  [[12, 15], [29, 41], [44, 50]],
  [[14, 16], [18, 24], [29, 41]],
  [[18, 26], [30, 41], [53, 56]],
  [[18, 26], [31, 41], [52, 58]],
  [[18, 26], [32, 41], [54, 58]],
  [[19, 26], [33, 41], [53, 60]],
  [[19, 25], [33, 40], [52, 60]],
  [[19, 24], [34, 39], [52, 60]],
  [[19, 24], [35, 38], [52, 59]],
  [[19, 23], [36, 38], [53, 58]],
  [[19, 22], [55, 58]],
  [[20, 22], [60, 61]],
  [[20, 21]],
  [],
]

// Cells (row, col) of the visited countries that the map can show
export const COUNTRY_CELLS: Record<string, [number, number][]> = {
  KZ: [[5, 41], [5, 42], [5, 43], [5, 44], [5, 45], [5, 46], [6, 41], [6, 42], [6, 43], [6, 44], [6, 45], [6, 46]],
  UZ: [[7, 42], [7, 43], [7, 44]],
  KG: [[7, 45], [7, 46]],
  GE: [[7, 40]],
  AM: [[8, 40]],
  AZ: [[7, 41]],
  TR: [[8, 37], [8, 38], [8, 39]],
}

export type Dot = { row: number; col: number; visited: boolean }

export function worldDots(visitedCodes: string[]): Dot[] {
  const visited = new Set(visitedCodes.flatMap((code) => (COUNTRY_CELLS[code] ?? []).map(([r, c]) => `${r}:${c}`)))
  return LAND.flatMap((spans, row) =>
    spans.flatMap(([from, to]) =>
      Array.from({ length: to - from + 1 }, (_, i) => ({ row, col: from + i, visited: visited.has(`${row}:${from + i}`) })),
    ),
  )
}
