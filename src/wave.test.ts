import { describe, it, expect } from 'vitest'
import { createWave, heightAt, poke, stepWave } from './wave'

const peak = (values: Float32Array) => Math.max(...Array.from(values, Math.abs))

describe('wave', () => {
  it('spreads a poke to its neighbours after one step', () => {
    const w = createWave(8)
    poke(w, 4, 4, 1)
    stepWave(w, 0.98)
    expect(heightAt(w, 5, 4)).not.toBe(0)
    expect(heightAt(w, 4, 5)).not.toBe(0)
  })

  it('fades to near silence', () => {
    const w = createWave(8)
    poke(w, 4, 4, 1)
    for (let i = 0; i < 2000; i++) stepWave(w, 0.98)
    expect(peak(w.current)).toBeLessThan(1e-3)
  })

  it('handles pokes at the corner', () => {
    const w = createWave(8)
    poke(w, 0, 0, 1)
    expect(() => stepWave(w, 0.98)).not.toThrow()
  })

  it('stays bounded under constant poking', () => {
    const w = createWave(16)
    for (let i = 0; i < 5000; i++) {
      for (let y = 0; y < 16; y++) poke(w, 3, y, 1)
      stepWave(w, 0.98)
    }
    expect(peak(w.current)).toBeLessThan(1000)
  })
})
