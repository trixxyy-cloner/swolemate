import { dateKey } from './dates.ts'
import type { ExerciseKind } from './exercises.ts'
import { parseGoalInput } from './profile.ts'
import { normalizeGroups } from './supersets.ts'
import { formatKg, lastTime, workingSets, type LoggedSet, type Workout, type WorkoutExercise } from './workout.ts'

export const WEIGHT_LIMITS = [0, 1000] as const
/** Also holds seconds, for exercises done on time. */
export const SET_REPS_LIMITS = [1, 3600] as const

/** A set as typed: the fields may be empty or half written until it is saved. */
export type SetDraft = Omit<LoggedSet, 'weight' | 'reps'> & { weight: string; reps: string }
export type ExerciseDraft = Omit<WorkoutExercise, 'sets'> & { sets: SetDraft[] }

type KindOf = (exerciseId: string) => ExerciseKind

const toDraft = (set: LoggedSet): SetDraft => ({ ...set, weight: formatKg(set.weight), reps: String(set.reps) })

export function draftOf(workout: Workout): ExerciseDraft[] {
  return workout.exercises.map((e) => ({ ...e, sets: e.sets.map(toDraft) }))
}

/** The planned sets with the values from last time, so only what was different needs typing. */
export function prefilled(exercise: WorkoutExercise, history: Workout[], kind: ExerciseKind): ExerciseDraft {
  const last = lastTime(history, exercise.exerciseId, '')
  const sets = Array.from({ length: exercise.plannedSets }, (_, i): SetDraft => {
    const before = last?.[i] ?? last?.at(-1)
    if (before) return toDraft({ ...before, rpe: null })
    // The first time there is no weight to guess.
    return { weight: kind === 'weight' ? '' : '0', reps: String(exercise.plannedReps), rpe: null, warmup: false }
  })
  return { ...exercise, sets }
}

/** One more set, like the one before it. */
export function withExtraSet(exercise: ExerciseDraft): ExerciseDraft {
  const last = exercise.sets.at(-1)
  const set: SetDraft = last
    ? { ...last, rpe: null, warmup: false }
    : { weight: '', reps: String(exercise.plannedReps), rpe: null, warmup: false }
  return { ...exercise, sets: [...exercise.sets, set] }
}

export function readSet(draft: SetDraft, kind: ExerciseKind): LoggedSet | null {
  const reps = parseGoalInput(draft.reps, SET_REPS_LIMITS)
  if (reps === null || !Number.isInteger(reps)) return null
  // Without a bar or machine, an empty weight means no extra weight.
  const noWeight = kind === 'time' || (kind === 'bodyweight' && draft.weight.trim() === '')
  const weight = noWeight ? 0 : parseGoalInput(draft.weight, WEIGHT_LIMITS)
  return weight === null ? null : { ...draft, weight, reps }
}

/** The same time of day on another day. */
export function moveToDay(time: number, day: string): number {
  if (dateKey(time) === day) return time
  const [year, month, date] = day.split('-').map(Number)
  const moved = new Date(time)
  moved.setFullYear(year!, month! - 1, date)
  return moved.getTime()
}

export type EditResult = { ok: true; workout: Workout } | { ok: false; reason: 'invalid' | 'empty' }

/** The finished workout as edited. One logged afterwards has no length, as nobody timed it. */
export function applyEdit(workout: Workout, drafts: ExerciseDraft[], day: string, kindOf: KindOf): EditResult {
  const exercises: WorkoutExercise[] = []
  for (const draft of drafts) {
    const sets = draft.sets.map((s) => readSet(s, kindOf(draft.exerciseId)))
    const valid = sets.filter((s) => s !== null)
    if (valid.length < sets.length) return { ok: false, reason: 'invalid' }
    exercises.push({ ...draft, sets: valid })
  }
  if (!exercises.some((e) => workingSets(e).length > 0)) return { ok: false, reason: 'empty' }
  const startedAt = moveToDay(workout.startedAt, day)
  const length = (workout.finishedAt ?? workout.startedAt) - workout.startedAt
  return { ok: true, workout: { ...workout, startedAt, finishedAt: startedAt + length, exercises: normalizeGroups(exercises) } }
}
