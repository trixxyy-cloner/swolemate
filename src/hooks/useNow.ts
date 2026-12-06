import { useEffect, useState } from 'react'

/** The current time, refreshed every `intervalMs` (paused with null). */
export function useNow(intervalMs: number | null): number {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (intervalMs === null) return
    const tick = () => setNow(Date.now())
    // Catch up at once, so a clock resumed after a pause never shows a stale time.
    const catchUp = setTimeout(tick, 0)
    const timer = setInterval(tick, intervalMs)
    return () => {
      clearTimeout(catchUp)
      clearInterval(timer)
    }
  }, [intervalMs])

  return now
}
