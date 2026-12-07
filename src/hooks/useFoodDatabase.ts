import { useCallback, useEffect, useState } from 'react'
import { parseFoodDatabase, type FoodDatabase } from '../lib/foods.ts'

// Loaded once per visit and only when needed; the service worker has it on the phone for offline use.
let request: Promise<FoodDatabase> | null = null

async function fetchDatabase(): Promise<FoodDatabase> {
  const response = await fetch('/data/livsmedel.json')
  if (!response.ok) throw new Error(`Food database answered ${response.status}`)
  return parseFoodDatabase(await response.json())
}

function loadDatabase(): Promise<FoodDatabase> {
  request ??= fetchDatabase().catch((error: unknown) => {
    // Forget the failure, so the next try asks again.
    request = null
    throw error
  })
  return request
}

export type FoodDatabaseState = { database: FoodDatabase | null; failed: boolean; retry: () => void }

export function useFoodDatabase(): FoodDatabaseState {
  const [database, setDatabase] = useState<FoodDatabase | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    loadDatabase().then(
      (loaded) => {
        if (!cancelled) setDatabase(loaded)
      },
      (error: unknown) => {
        console.error('Could not load the food database', error)
        if (!cancelled) setFailed(true)
      },
    )
    return () => {
      cancelled = true
    }
  }, [attempt])

  const retry = useCallback(() => {
    setFailed(false)
    setAttempt((n) => n + 1)
  }, [])

  return { database, failed, retry }
}
