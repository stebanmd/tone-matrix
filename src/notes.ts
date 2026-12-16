const PENTATONIC_STEPS = [0, 2, 4, 7, 9]
const C3 = 130.81

export function rowFrequency(row: number): number {
  const degree = 15 - row
  const semitones = 12 * Math.floor(degree / 5) + PENTATONIC_STEPS[degree % 5]
  return C3 * 2 ** (semitones / 12)
}
