import { DEFAULT_WEIGHT_STEP, roundKg } from './weightStep.ts'
import { workingSets, type LoggedSet, type Workout, type WorkoutExercise } from './workout.ts'

/** Epley's estimate of the most you could lift once. */
export function estimatedOneRepMax(weight: number, reps: number): number {
  if (reps <= 0) return 0
  if (reps === 1) return weight
  return weight * (1 + reps / 30)
}

export function roundHalf(n: number): number {
  return Math.round(n * 2) / 2
}

export type ExerciseSession = {
  workoutId: string
  date: number
  sets: LoggedSet[]
  best: { weight: number; reps: number; e1rm: number }
}

const finished = (workouts: Workout[]) => workouts.filter((w) => w.finishedAt !== null)

function setsOf(workout: Workout, exerciseId: string): LoggedSet[] {
  return workout.exercises.filter((e) => e.exerciseId === exerciseId).flatMap(workingSets)
}

/** Heavier wins; at the same weight, more reps wins. */
function heavier(a: { weight: number; reps: number }, b: { weight: number; reps: number }): boolean {
  return a.weight > b.weight || (a.weight === b.weight && a.reps > b.reps)
}

function heaviestSet(sets: LoggedSet[]): LoggedSet | null {
  return sets.reduce<LoggedSet | null>((best, s) => (best === null || heavier(s, best) ? s : best), null)
}

/** Every finished workout that had working sets of the exercise, oldest first. */
export function exerciseSessions(workouts: Workout[], exerciseId: string): ExerciseSession[] {
  return finished(workouts)
    .sort((a, b) => a.startedAt - b.startedAt)
    .flatMap((w) => {
      const sets = setsOf(w, exerciseId)
      if (sets.length === 0) return []
      const best = sets
        .map((s) => ({ weight: s.weight, reps: s.reps, e1rm: estimatedOneRepMax(s.weight, s.reps) }))
        .reduce((a, b) => (b.e1rm > a.e1rm ? b : a))
      return [{ workoutId: w.id, date: w.startedAt, sets, best }]
    })
}

export type Records = {
  heaviest: { weight: number; reps: number; date: number } | null
  bestE1rm: { value: number; weight: number; reps: number; date: number } | null
}

export function personalRecords(sessions: ExerciseSession[]): Records {
  let heaviest: Records['heaviest'] = null
  let bestE1rm: Records['bestE1rm'] = null
  for (const session of sessions) {
    const top = heaviestSet(session.sets)
    if (top && (heaviest === null || heavier(top, heaviest))) heaviest = { weight: top.weight, reps: top.reps, date: session.date }
    if (bestE1rm === null || session.best.e1rm > bestE1rm.value) {
      bestE1rm = { value: session.best.e1rm, weight: session.best.weight, reps: session.best.reps, date: session.date }
    }
  }
  return { heaviest, bestE1rm }
}

/** Exercises in `workout` where the heaviest set beat everything from earlier workouts. A first time is no record. */
export function newRecords(workouts: Workout[], workout: Workout): { exerciseId: string; weight: number; reps: number }[] {
  const earlier = finished(workouts).filter((w) => w.id !== workout.id && w.startedAt < workout.startedAt)
  const ids = [...new Set(workout.exercises.map((e) => e.exerciseId))]
  return ids.flatMap((exerciseId) => {
    const now = heaviestSet(setsOf(workout, exerciseId))
    const before = heaviestSet(earlier.flatMap((w) => setsOf(w, exerciseId)))
    return now && before && heavier(now, before) ? [{ exerciseId, weight: now.weight, reps: now.reps }] : []
  })
}

/** The weight every planned set was done at with all planned reps, or null if the session fell short. */
function cleanWeight(exercise: WorkoutExercise): number | null {
  const planned = workingSets(exercise).slice(0, exercise.plannedSets)
  if (planned.length < exercise.plannedSets) return null
  const weight = planned[0]!.weight
  const allHit = planned.every((s) => s.weight === weight && s.reps >= exercise.plannedReps)
  return allHit && weight > 0 ? weight : null
}

/** All planned reps two sessions in a row at the same weight: time for one step more. */
export function progressionSuggestion(
  workouts: Workout[],
  exerciseId: string,
  excludeId: string,
  step: number = DEFAULT_WEIGHT_STEP,
): number | null {
  const lastTwo = finished(workouts)
    .filter((w) => w.id !== excludeId && setsOf(w, exerciseId).length > 0)
    .sort((a, b) => b.startedAt - a.startedAt)
    .slice(0, 2)
  if (lastTwo.length < 2) return null
  const weights = lastTwo.map((w) => {
    const exercise = w.exercises.find((e) => e.exerciseId === exerciseId && workingSets(e).length > 0)
    return exercise ? cleanWeight(exercise) : null
  })
  const [latest, before] = weights
  return latest != null && latest === before ? roundKg(latest + step) : null
}

/** Exercises with logged working sets, most recently done first. */
export function loggedExercises(workouts: Workout[]): { exerciseId: string; lastDate: number }[] {
  const last = new Map<string, number>()
  for (const w of finished(workouts)) {
    for (const e of w.exercises) {
      if (workingSets(e).length > 0) last.set(e.exerciseId, Math.max(last.get(e.exerciseId) ?? 0, w.startedAt))
    }
  }
  return [...last].map(([exerciseId, lastDate]) => ({ exerciseId, lastDate })).sort((a, b) => b.lastDate - a.lastDate)
}

/** 1, 2 or 5 times a power of ten: the smallest such step of at least raw, and never below 1. */
function niceStep(raw: number): number {
  const power = 10 ** Math.floor(Math.log10(Math.max(raw, 1)))
  return [1, 2, 5, 10].map((m) => m * power).find((step) => step >= raw) ?? 10 * power
}

/**
 * The y-axis of a chart: some air around the values, never flat, never below zero, with gridlines at
 * round numbers so every label sits exactly on its line.
 */
export function chartAxis(values: number[]): { min: number; max: number; ticks: number[] } {
  const low = Math.min(...values)
  const high = Math.max(...values)
  const pad = high > low ? (high - low) * 0.15 : Math.max(high * 0.05, 1)
  const step = niceStep((high - low + 2 * pad) / 2)
  const min = Math.max(0, Math.floor((low - pad) / step) * step)
  const max = Math.ceil((high + pad) / step) * step
  const ticks: number[] = []
  for (let t = min; t <= max + step / 2; t += step) ticks.push(Math.round(t * 100) / 100)
  return { min, max, ticks }
}
