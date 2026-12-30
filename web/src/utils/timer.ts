
export function secondsLeft(endAt: number, now: number): number {
  return Math.max(0, Math.round((endAt - now) / 1000))
}
