import { describe, it, expect } from 'vitest'
import { CELL, GAP, GRID, cellAt } from './layout'

describe('cellAt', () => {
  it('finds the top-left cell', () => expect(cellAt(5, 5)).toEqual({ row: 0, col: 0 }))
  it('finds the second column', () => expect(cellAt(CELL + GAP + 1, 1)).toEqual({ row: 0, col: 1 }))
  it('ignores points left of or above the grid', () => expect(cellAt(-1, 5)).toBeNull())
  it('ignores points past the grid', () => expect(cellAt(5, GRID * (CELL + GAP) + 10)).toBeNull())
})
