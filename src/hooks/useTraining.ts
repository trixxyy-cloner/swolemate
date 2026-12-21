import { useMemo } from 'react'
import { library } from '../data/exercises.ts'
import { parseCardio, type CardioSession } from '../lib/cardio.ts'
import { parseCustomExercise, type Exercise } from '../lib/exercises.ts'
import { getLanguage } from '../lib/i18n.ts'
import { parseTemplate, type Template } from '../lib/templates.ts'
import { parseWorkout, type Workout } from '../lib/workout.ts'
import { useCollection } from './useCollection.ts'

export type Training = {
  /** Oldest first, the order they were made in. */
  templates: Template[]
  /** Finished workouts, newest first. */
  workouts: Workout[]
  /** The running workout, if any. It lives in Firestore, so it survives a reload or a dead battery. */
  active: Workout | null
  /** Newest first. Kept apart from workouts, so it never makes a training day with a higher food target. */
  cardio: CardioSession[]
  /** The built-in library plus the person's own exercises. */
  exercises: Exercise[]
  loading: boolean
}

export function useTraining(uid: string): Training {
  const templates = useCollection(uid, 'templates', parseTemplate)
  const workouts = useCollection(uid, 'workouts', parseWorkout)
  const custom = useCollection(uid, 'exercises', parseCustomExercise)
  const cardio = useCollection(uid, 'cardio', parseCardio)

  return useMemo(() => {
    const byNewest = [...workouts.items].sort((a, b) => b.startedAt - a.startedAt)
    return {
      templates: [...templates.items].sort((a, b) => a.createdAt - b.createdAt),
      workouts: byNewest.filter((w) => w.finishedAt !== null),
      // Two unfinished ones can exist if two phones started a workout; the newest wins.
      active: byNewest.find((w) => w.finishedAt === null) ?? null,
      cardio: [...cardio.items].sort((a, b) => b.at - a.at),
      exercises: [...library(getLanguage()), ...custom.items],
      loading: templates.loading || workouts.loading || custom.loading || cardio.loading,
    }
  }, [templates, workouts, custom, cardio])
}
