import type { ExerciseKind } from './exercises.ts'
import { normalizeGroups, toggleSupersetWithNext } from './supersets.ts'
import {
  DEFAULT_REST,
  REPS_LIMITS,
  REST_LIMITS,
  SETS_LIMITS,
  defaultReps,
  groupOf,
  intIn,
  isRecord,
  type Template,
} from './templates.ts'

export type LoggedSet = { weight: number; reps: number; rpe: number | null; warmup: boolean }

export type WorkoutExercise = {
  exerciseId: string
  plannedSets: number
  plannedReps: number
  supersetGroup: number | null
  sets: LoggedSet[]
}

export type Workout = {
  id: string
  name: string
  templateId: string | null
  startedAt: number
  /** null while the workout is running. */
  finishedAt: number | null
  restSeconds: number
  exercises: WorkoutExercise[]
}

function parseSet(data: unknown): LoggedSet | null {
  if (!isRecord(data)) return null
  const { weight, reps, rpe } = data
  if (typeof weight !== 'number' || !Number.isFinite(weight) || weight < 0) return null
  if (typeof reps !== 'number' || !Number.isInteger(reps) || reps < 0) return null
  return {
    weight,
    reps,
    rpe: typeof rpe === 'number' && rpe >= 1 && rpe <= 10 ? rpe : null,
    warmup: data.warmup === true,
  }
}

function parseExercise(data: unknown): WorkoutExercise | null {
  if (!isRecord(data) || typeof data.exerciseId !== 'string') return null
  const sets = Array.isArray(data.sets) ? data.sets.map(parseSet) : []
  return {
    exerciseId: data.exerciseId,
    plannedSets: intIn(data.plannedSets, SETS_LIMITS, 3),
    plannedReps: intIn(data.plannedReps, REPS_LIMITS, 10),
    supersetGroup: groupOf(data.supersetGroup),
    sets: sets.filter((s) => s !== null),
  }
}

export function parseWorkout(id: string, data: unknown): Workout | null {
  if (!isRecord(data) || typeof data.startedAt !== 'number') return null
  const exercises = Array.isArray(data.exercises) ? data.exercises.map(parseExercise) : []
  return {
    id,
    name: typeof data.name === 'string' && data.name.trim() ? data.name : 'Pass',
    templateId: typeof data.templateId === 'string' ? data.templateId : null,
    startedAt: data.startedAt,
    finishedAt: typeof data.finishedAt === 'number' ? data.finishedAt : null,
    restSeconds: intIn(data.restSeconds, REST_LIMITS, DEFAULT_REST),
    exercises: normalizeGroups(exercises.filter((e) => e !== null)),
  }
}

/** The workout gets its own copy of the plan, so editing the schedule later never changes it. */
export function startWorkout(id: string, template: Template | null, now: number): Workout {
  return {
    id,
    name: template?.name ?? 'Eget pass',
    templateId: template?.id ?? null,
    startedAt: now,
    finishedAt: null,
    restSeconds: template?.restSeconds ?? DEFAULT_REST,
    exercises: (template?.exercises ?? []).map((e) => ({
      exerciseId: e.exerciseId,
      plannedSets: e.sets,
      plannedReps: e.reps,
      supersetGroup: e.supersetGroup,
      sets: [],
    })),
  }
}

function updateAt(workout: Workout, index: number, change: (e: WorkoutExercise) => WorkoutExercise): Workout {
  return { ...workout, exercises: workout.exercises.map((e, i) => (i === index ? change(e) : e)) }
}

export function addExercise(workout: Workout, exerciseId: string, kind: ExerciseKind): Workout {
  return {
    ...workout,
    exercises: [
      ...workout.exercises,
      { exerciseId, plannedSets: 3, plannedReps: defaultReps(kind), supersetGroup: null, sets: [] },
    ],
  }
}

export function removeExercise(workout: Workout, index: number): Workout {
  return { ...workout, exercises: normalizeGroups(workout.exercises.filter((_, i) => i !== index)) }
}

export function toggleWorkoutSuperset(workout: Workout, index: number): Workout {
  return { ...workout, exercises: toggleSupersetWithNext(workout.exercises, index) }
}

export function logSet(workout: Workout, index: number, set: LoggedSet): Workout {
  return updateAt(workout, index, (e) => ({ ...e, sets: [...e.sets, set] }))
}

export function removeLastSet(workout: Workout, index: number): Workout {
  return updateAt(workout, index, (e) => ({ ...e, sets: e.sets.slice(0, -1) }))
}

export function setRpe(workout: Workout, index: number, rpe: number | null): Workout {
  return updateAt(workout, index, (e) => ({
    ...e,
    sets: e.sets.map((s, i) => (i === e.sets.length - 1 ? { ...s, rpe } : s)),
  }))
}

export function workingSets(exercise: WorkoutExercise): LoggedSet[] {
  return exercise.sets.filter((s) => !s.warmup)
}

function hasSetsLeft(exercise: WorkoutExercise): boolean {
  return workingSets(exercise).length < exercise.plannedSets
}

/**
 * Where to go after a set was logged on exercise `index`, and whether the rest timer starts.
 * In a superset the exercises take turns without rest; the rest comes after the last one in the round.
 */
export function afterSet(workout: Workout, index: number): { next: number; rest: boolean } {
  const current = workout.exercises[index]
  if (!current) return { next: index, rest: true }
  if (current.sets.at(-1)?.warmup) return { next: index, rest: false }
  const group = current.supersetGroup
  if (group === null) return { next: index, rest: true }

  const members = workout.exercises.flatMap((e, i) => (e.supersetGroup === group ? [i] : []))
  const laterInRound = members.find((i) => i > index && hasSetsLeft(workout.exercises[i]!))
  if (laterInRound !== undefined) return { next: laterInRound, rest: false }
  const nextRound = members.find((i) => hasSetsLeft(workout.exercises[i]!))
  return { next: nextRound ?? index, rest: true }
}

/** Working sets from the latest finished workout that had this exercise, or null the first time. */
export function lastTime(workouts: Workout[], exerciseId: string, excludeId: string): LoggedSet[] | null {
  const finished = workouts
    .filter((w) => w.finishedAt !== null && w.id !== excludeId)
    .sort((a, b) => b.startedAt - a.startedAt)
  for (const w of finished) {
    const sets = w.exercises.filter((e) => e.exerciseId === exerciseId).flatMap(workingSets)
    if (sets.length > 0) return sets
  }
  return null
}
/** What the weight and reps steppers start at; `suggested` is a progression weight for the first set. */
/** What the weight and reps steppers start at.  is a progression weight for the first set. */
export function startingValues(
  exercise: WorkoutExercise,
  last: LoggedSet[] | null,
  kind: ExerciseKind,
  suggested: number | null = null,
): { weight: number; reps: number } {
  const justLogged = workingSets(exercise).at(-1)
  if (justLogged) return { weight: justLogged.weight, reps: justLogged.reps }
  if (suggested !== null) return { weight: suggested, reps: exercise.plannedReps }
  const first = last?.[0]
  if (first) return { weight: first.weight, reps: exercise.plannedReps }
  return { weight: kind === 'weight' ? 20 : 0, reps: exercise.plannedReps }
}

export function formatKg(kg: number): string {
  return String(Math.round(kg * 100) / 100).replace('.', ',')
}

function weightLabel(weight: number, kind: ExerciseKind): string {
  if (kind !== 'bodyweight') return `${formatKg(weight)} kg`
  return weight === 0 ? 'Kroppsvikt' : `+${formatKg(weight)} kg`
}

/** "67,5 kg × 8, 8, 7"; neighbouring sets with the same weight share it. */
export function formatSets(sets: LoggedSet[], kind: ExerciseKind): string {
  if (kind === 'time') return sets.map((s) => `${s.reps} s`).join(', ')
  const runs: { weight: number; reps: number[] }[] = []
  for (const s of sets) {
    const run = runs.at(-1)
    if (run && run.weight === s.weight) run.reps.push(s.reps)
    else runs.push({ weight: s.weight, reps: [s.reps] })
  }
  return runs.map((r) => `${weightLabel(r.weight, kind)} × ${r.reps.join(', ')}`).join('; ')
}

export function restRemaining(endsAt: number, now: number): number {
  return Math.max(0, Math.ceil((endsAt - now) / 1000))
}

export function formatClock(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}

export function workoutVolume(workout: Workout): number {
  return workout.exercises.flatMap(workingSets).reduce((sum, s) => sum + s.weight * s.reps, 0)
}

export function workoutSetCount(workout: Workout): number {
  return workout.exercises.flatMap(workingSets).length
}
