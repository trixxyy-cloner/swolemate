import { useCallback, useEffect, useState } from 'react'
import { restRemaining } from '../lib/workout.ts'
import { useNow } from './useNow.ts'

const KEY = 'swolemate.rest'

type Rest = { endsAt: number; seconds: number }

function readStored(workoutId: string): Rest | null {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    if (typeof stored !== 'object' || stored === null) return null
    const { id, endsAt, seconds } = stored as Record<string, unknown>
    if (id !== workoutId || typeof endsAt !== 'number' || typeof seconds !== 'number') return null
    return endsAt > Date.now() ? { endsAt, seconds } : null
  } catch {
    return null
  }
}

function store(value: ({ id: string } & Rest) | null) {
  try {
    if (value) localStorage.setItem(KEY, JSON.stringify(value))
    else localStorage.removeItem(KEY)
  } catch {
    // Private mode can refuse storage; the timer still runs, it just won't survive a reload.
  }
}

/**
 * The rest timer counts towards an end time instead of counting down ticks, so it is right even after
 * the phone has slept, and the end time is kept on the phone so a reload does not lose it.
 */
export function useRestTimer(workoutId: string) {
  const [rest, setRest] = useState<Rest | null>(() => readStored(workoutId))
  const endsAt = rest?.endsAt ?? null
  const now = useNow(endsAt === null ? null : 250)
  // The clock can be a moment old when the timer starts; capping at the full rest hides that.
  const remaining = rest === null ? 0 : Math.min(rest.seconds, restRemaining(rest.endsAt, now))

  useEffect(() => {
    if (endsAt === null) return
    const done = setTimeout(() => {
      navigator.vibrate?.(200)
      setRest(null)
      store(null)
    }, endsAt - Date.now())
    return () => clearTimeout(done)
  }, [endsAt])

  const start = useCallback(
    (seconds: number) => {
      if (seconds <= 0) return
      const next = { endsAt: Date.now() + seconds * 1000, seconds }
      setRest(next)
      store({ id: workoutId, ...next })
    },
    [workoutId],
  )

  /** More rest now, for when the last set was heavier than planned. */
  const extend = useCallback(
    (seconds: number) => {
      setRest((current) => {
        if (current === null) return current
        const next = { endsAt: current.endsAt + seconds * 1000, seconds: current.seconds + seconds }
        store({ id: workoutId, ...next })
        return next
      })
    },
    [workoutId],
  )

  const skip = useCallback(() => {
    setRest(null)
    store(null)
  }, [])

  return { resting: remaining > 0, remaining, total: rest?.seconds ?? 0, start, extend, skip }
}
