import { collection, onSnapshot } from 'firebase/firestore'
import { useCallback, useEffect, useSyncExternalStore } from 'react'
import { parseBodyDay } from '../lib/body.ts'
import { parseCardio } from '../lib/cardio.ts'
import { parseCustomExercise } from '../lib/exercises.ts'
import { db } from '../lib/firebase.ts'
import { parseFood } from '../lib/foods.ts'
import { createLiveLists, type Listen, type LiveList } from '../lib/liveLists.ts'
import { parseMealDay } from '../lib/meals.ts'
import { parseRecipe } from '../lib/recipes.ts'
import type { CollectionName } from '../lib/store.ts'
import { parseSupplement, parseSupplementDay } from '../lib/supplements.ts'
import { parseTemplate } from '../lib/templates.ts'
import { parseWorkout } from '../lib/workout.ts'

type Parse<T> = (id: string, data: unknown) => T | null

const lists = createLiveLists()

const keyOf = (uid: string, name: CollectionName) => `${uid}/${name}`

function listenTo<T>(uid: string, name: CollectionName, parse: Parse<T>): Listen<T> {
  return (onItems, onError) =>
    onSnapshot(
      collection(db, 'users', uid, name),
      (snapshot) => onItems(snapshot.docs.map((d) => parse(d.id, d.data())).filter((item) => item !== null)),
      (error) => {
        console.error(`Could not read ${name}`, error)
        onError()
      },
    )
}

/** A live list of one of the person's collections. `parse` must be a stable (module-level) function. */
export function useCollection<T>(uid: string, name: CollectionName, parse: Parse<T>): LiveList<T> {
  const subscribe = useCallback(
    (onChange: () => void) => lists.watch(keyOf(uid, name), listenTo(uid, name, parse), onChange),
    [uid, name, parse],
  )
  return useSyncExternalStore(subscribe, () => lists.read<T>(keyOf(uid, name)))
}

// Photos are left out: they are heavy, and only their own screen needs them.
const PARSERS: Record<Exclude<CollectionName, 'photos' | 'photoFiles'>, Parse<unknown>> = {
  exercises: parseCustomExercise,
  templates: parseTemplate,
  workouts: parseWorkout,
  foods: parseFood,
  recipes: parseRecipe,
  meals: parseMealDay,
  supplements: parseSupplement,
  supplementDays: parseSupplementDay,
  bodyMetrics: parseBodyDay,
  cardio: parseCardio,
}

/** Loads every list at the start, so no tab has to show a loader, and lets go of them at sign-out. */
export function usePreloadedCollections(uid: string): void {
  useEffect(() => {
    for (const name of Object.keys(PARSERS) as (keyof typeof PARSERS)[]) {
      lists.watch(keyOf(uid, name), listenTo(uid, name, PARSERS[name]), () => {})
    }
    return () => lists.closeAll()
  }, [uid])
}
