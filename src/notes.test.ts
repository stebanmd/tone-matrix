import { describe, it, expect } from 'vitest'
import { rowFrequency } from './notes'

describe('rowFrequency', () => {
  it('maps the bottom row to C3', () => expect(rowFrequency(15)).toBeCloseTo(130.81, 1))
  it('steps up the major pentatonic', () => expect(rowFrequency(14)).toBeCloseTo(146.83, 1))
  it('reaches the next octave after five rows', () => expect(rowFrequency(10)).toBeCloseTo(261.63, 1))
  it('maps the top row to C6', () => expect(rowFrequency(0)).toBeCloseTo(1046.5, 1))
})
