/** How far the finger has to go before letting go refreshes. */
export const PULL_THRESHOLD = 130

type Point = { x: number; y: number }

/** How far down the finger has pulled, or null when the movement is something else (sideways, or up). */
export function pullDistance(start: Point, now: Point): number | null {
  const down = now.y - start.y
  return down > 0 && down > Math.abs(now.x - start.x) ? down : null
}
