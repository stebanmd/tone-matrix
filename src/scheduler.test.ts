import { describe, it, expect } from 'vitest'
import { dueSteps, prunePending } from './scheduler'

describe('dueSteps', () => {
  it('returns steps inside the lookahead window', () => {
    const r = dueSteps({ step: 0, nextTime: 1 }, 1, 0.3, 0.125, 16)
    expect(r.due).toEqual([{ step: 0, time: 1 }, { step: 1, time: 1.125 }, { step: 2, time: 1.25 }])
    expect(r.clock).toEqual({ step: 3, nextTime: 1.375 })
  })

  it('wraps after the last step', () => {
    expect(dueSteps({ step: 15, nextTime: 0 }, 0, 0.1, 0.125, 16).clock.step).toBe(0)
  })

  it('skips missed steps after the tab was in the background', () => {
    const r = dueSteps({ step: 4, nextTime: 1 }, 60, 0.1, 0.125, 16)
    expect(r.due).toHaveLength(1)
    expect(r.due[0].time).toBe(60)
  })
})

describe('prunePending', () => {
  it('drops steps that sounded longer ago than the max age', () => {
    const pending = [{ step: 0, time: 1 }, { step: 1, time: 1.9 }, { step: 2, time: 2.1 }]
    expect(prunePending(pending, 2, 0.125)).toEqual([{ step: 1, time: 1.9 }, { step: 2, time: 2.1 }])
  })

  it('keeps the queue bounded through an hour of undrawn background playback', () => {
    let clock = { step: 0, nextTime: 0 }
    let pending: { step: number; time: number }[] = []
    for (let now = 0; now < 3600; now += 0.025) {
      const r = dueSteps(clock, now, 0.1, 0.125, 16)
      clock = r.clock
      pending = [...prunePending(pending, now, 0.125), ...r.due]
    }
    expect(pending.length).toBeLessThanOrEqual(3)
  })
})
