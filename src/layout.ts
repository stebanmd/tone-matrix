export const CELL = 32
export const GAP = 6
export const GRID = 16
export const PITCH = CELL + GAP
export const CANVAS_SIZE = GRID * PITCH - GAP

export function cellAt(x: number, y: number): { row: number; col: number } | null {
  const col = Math.floor(x / PITCH)
  const row = Math.floor(y / PITCH)
  if (col < 0 || row < 0 || col >= GRID || row >= GRID) return null
  return { row, col }
}
