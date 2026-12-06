import { collection, onSnapshot } from 'firebase/firestore'
import { useEffect, useState } from 'react'
import { db } from '../lib/firebase.ts'
import type { TrainingCollection } from '../lib/trainingStore.ts'

type Parse<T> = (id: string, data: unknown) => T | null

/** A live list of one of the person's collections. `parse` must be a stable (module-level) function. */
export function useCollection<T>(uid: string, name: TrainingCollection, parse: Parse<T>): { items: T[]; loading: boolean } {
  const [state, setState] = useState<{ items: T[]; loading: boolean }>({ items: [], loading: true })

  useEffect(
    () =>
      onSnapshot(
        collection(db, 'users', uid, name),
        (snapshot) => {
          const items = snapshot.docs.map((d) => parse(d.id, d.data())).filter((item) => item !== null)
          setState({ items, loading: false })
        },
        (error) => {
          console.error(`Could not read ${name}`, error)
          setState((current) => ({ ...current, loading: false }))
        },
      ),
    [uid, name, parse],
  )

  return state
}
