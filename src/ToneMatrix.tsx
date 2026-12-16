import { useEffect, useRef, type PointerEvent } from 'react'
import { createAudioEngine } from './audio'
import { CANVAS_SIZE, CELL, GRID, PITCH, cellAt } from './layout'
import { rowFrequency } from './notes'
import { dueSteps, prunePending, type Clock } from './scheduler'
import { createWave, heightAt, poke, stepWave } from './wave'

const STEP_DURATION = 0.125
const LOOKAHEAD = 0.1
const SCHEDULE_INTERVAL_MS = 25
const WAVE_SCALE = 4
const WAVE_DAMPING = 0.95
const WAVE_PULSE = 10
const OFF_LEVEL = 0x33
const ON_COLOR = '#ddd'

type Engine = ReturnType<typeof createAudioEngine>
type Step = { step: number; time: number }

const emptyGrid = () => Array.from({ length: GRID }, () => Array<boolean>(GRID).fill(false))

export default function ToneMatrix() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const grid = useRef(emptyGrid())
  const engine = useRef<Engine | null>(null)
  const clock = useRef<Clock>({ step: 0, nextTime: 0 })
  const pending = useRef<Step[]>([])
  const wave = useRef(createWave(GRID * WAVE_SCALE))
  const paintValue = useRef<boolean | null>(null)
  const soundingColumn = useRef<number | null>(null)
  const scheduler = useRef<number | undefined>(undefined)

  useEffect(() => {
    const canvas = canvasRef.current!
    const context = canvas.getContext('2d')!
    const ratio = window.devicePixelRatio || 1
    canvas.width = canvas.height = CANVAS_SIZE * ratio
    context.setTransform(ratio, 0, 0, ratio, 0, 0)

    const cellGlow = (row: number, col: number) => {
      let sum = 0
      for (let y = 0; y < WAVE_SCALE; y++)
        for (let x = 0; x < WAVE_SCALE; x++)
          sum += Math.abs(heightAt(wave.current, col * WAVE_SCALE + x, row * WAVE_SCALE + y))
      return Math.min(1, sum / WAVE_SCALE ** 2) ** 2
    }

    const releaseSoundedSteps = (now: number) => {
      while (pending.current.length && pending.current[0].time <= now) {
        const { step, time } = pending.current.shift()!
        soundingColumn.current = step
        if (now - time > STEP_DURATION) continue
        grid.current.forEach((cells, row) => {
          if (cells[step])
            poke(wave.current, step * WAVE_SCALE + WAVE_SCALE / 2, row * WAVE_SCALE + WAVE_SCALE / 2, WAVE_PULSE)
        })
      }
    }

    const draw = () => {
      releaseSoundedSteps(engine.current?.context.currentTime ?? 0)
      stepWave(wave.current, WAVE_DAMPING)
      context.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE)
      for (let row = 0; row < GRID; row++) {
        for (let col = 0; col < GRID; col++) {
          const on = grid.current[row][col]
          const sounding = on && col === soundingColumn.current
          const level = Math.round(OFF_LEVEL + cellGlow(row, col) * (0xff - OFF_LEVEL))
          context.fillStyle = sounding ? '#fff' : on ? ON_COLOR : `rgb(${level},${level},${level})`
          context.shadowColor = '#fff'
          context.shadowBlur = sounding ? 24 : 0
          context.beginPath()
          context.roundRect(col * PITCH, row * PITCH, CELL, CELL, 4)
          context.fill()
        }
      }
      frame = requestAnimationFrame(draw)
    }
    let frame = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(frame)
      clearInterval(scheduler.current)
      void engine.current?.context.close()
      engine.current = null
    }
  }, [])

  const startAudio = () => {
    if (engine.current) {
      void engine.current.context.resume()
      return
    }
    const created = createAudioEngine()
    engine.current = created
    clock.current = { step: 0, nextTime: created.context.currentTime }
    scheduler.current = window.setInterval(() => {
      const now = created.context.currentTime
      const { due, clock: next } = dueSteps(clock.current, now, LOOKAHEAD, STEP_DURATION, GRID)
      clock.current = next
      for (const { step, time } of due)
        grid.current.forEach((cells, row) => {
          if (cells[step]) created.playNote(rowFrequency(row), time)
        })
      pending.current = [...prunePending(pending.current, now, STEP_DURATION), ...due]
    }, SCHEDULE_INTERVAL_MS)
  }

  const cellUnderPointer = (event: PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const scale = CANVAS_SIZE / rect.width
    return cellAt((event.clientX - rect.left) * scale, (event.clientY - rect.top) * scale)
  }

  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    startAudio()
    const cell = cellUnderPointer(event)
    if (!cell) return
    paintValue.current = !grid.current[cell.row][cell.col]
    grid.current[cell.row][cell.col] = paintValue.current
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const onPointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    if (paintValue.current === null) return
    const cell = cellUnderPointer(event)
    if (cell) grid.current[cell.row][cell.col] = paintValue.current
  }

  const stopPainting = () => {
    paintValue.current = null
  }

  const onPointerUp = () => {
    stopPainting()
    void engine.current?.context.resume()
  }

  return (
    <div className="tone-matrix">
      <div className="frame">
        <canvas
          ref={canvasRef}
          aria-label="Tone grid: click or drag to toggle notes"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={stopPainting}
        />
      </div>
      <button type="button" onClick={() => (grid.current = emptyGrid())}>
        Clear
      </button>
    </div>
  )
}
