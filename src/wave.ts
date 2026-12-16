export type Wave = { size: number; current: Float32Array; previous: Float32Array }

export function createWave(size: number): Wave {
  return { size, current: new Float32Array(size * size), previous: new Float32Array(size * size) }
}

function inside(wave: Wave, x: number, y: number): boolean {
  return x >= 0 && y >= 0 && x < wave.size && y < wave.size
}

export function heightAt(wave: Wave, x: number, y: number): number {
  return inside(wave, x, y) ? wave.current[y * wave.size + x] : 0
}

export function poke(wave: Wave, x: number, y: number, amount: number): void {
  if (inside(wave, x, y)) wave.current[y * wave.size + x] += amount
}

export function stepWave(wave: Wave, damping: number): void {
  const { size, previous } = wave
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const neighbours =
        heightAt(wave, x - 1, y) + heightAt(wave, x + 1, y) + heightAt(wave, x, y - 1) + heightAt(wave, x, y + 1)
      const i = y * size + x
      previous[i] = (neighbours / 2 - previous[i]) * damping
    }
  }
  wave.previous = wave.current
  wave.current = previous
}
