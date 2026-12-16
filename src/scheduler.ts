export type Clock = { step: number; nextTime: number }

export function dueSteps(
  clock: Clock,
  now: number,
  lookahead: number,
  stepDuration: number,
  steps: number,
): { due: { step: number; time: number }[]; clock: Clock } {
  let { step, nextTime } = clock
  if (nextTime < now) nextTime = now
  const due = []
  while (nextTime < now + lookahead) {
    due.push({ step, time: nextTime })
    step = (step + 1) % steps
    nextTime += stepDuration
  }
  return { due, clock: { step, nextTime } }
}

export function prunePending<T extends { time: number }>(pending: T[], now: number, maxAge: number): T[] {
  return pending.filter(({ time }) => now - time <= maxAge)
}
