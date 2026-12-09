import { describe, expect, test, vi } from 'vitest'
import type { LoggedSet, Workout, WorkoutExercise } from './workout.ts'

// The pure functions need no Firebase connection; this keeps the test from starting one.
vi.mock('./firebase.ts', () => ({ db: {} }))

const { applyEdit, draftOf, moveToDay, prefilled, readSet, withExtraSet } = await import('./workoutEdit.ts')

const set = (weight: number, reps: number, extra: Partial<LoggedSet> = {}): LoggedSet => ({ weight, reps, rpe: null, warmup: false, ...extra })
const exercise = (sets: LoggedSet[], extra: Partial<WorkoutExercise> = {}): WorkoutExercise => ({
  exerciseId: 'bench',
  plannedSets: 3,
  plannedReps: 8,
  supersetGroup: null,
  sets,
  ...extra,
})
const at = (day: number, hour: number, minute = 0) => new Date(2026, 11, day, hour, minute).getTime()
const workout = (exercises: WorkoutExercise[], extra: Partial<Workout> = {}): Workout => ({
  id: 'w',
  name: 'Push',
  templateId: 't',
  startedAt: at(7, 18),
  finishedAt: at(7, 19),
  restSeconds: 90,
  exercises,
  ...extra,
})
const typed = (weight: string, reps: string) => ({ weight, reps, rpe: null, warmup: false })
const asWeight = () => 'weight' as const

describe('prefilled', () => {
  test('uses the sets from last time, and the last of them for extra planned sets', () => {
    const history = [workout([exercise([set(40, 10, { warmup: true }), set(67.5, 8, { rpe: 9 }), set(65, 7)])])]
    expect(prefilled(exercise([]), history, 'weight').sets).toEqual([typed('67,5', '8'), typed('65', '7'), typed('65', '7')])
  })

  test('leaves the weight to be typed the first time', () => {
    expect(prefilled(exercise([], { plannedSets: 1 }), [], 'weight').sets).toEqual([typed('', '8')])
    expect(prefilled(exercise([], { plannedSets: 1 }), [], 'bodyweight').sets).toEqual([typed('0', '8')])
  })
})

describe('readSet', () => {
  test('reads a decimal comma', () => {
    expect(readSet(typed('67,5', '8'), 'weight')).toEqual(set(67.5, 8))
  })

  test('refuses empty and impossible values', () => {
    for (const draft of [typed('', '8'), typed('60', ''), typed('60', '0'), typed('60', '7,5'), typed('x', '8'), typed('6000', '8')]) {
      expect(readSet(draft, 'weight')).toBeNull()
    }
  })

  test('needs no weight for bodyweight and timed exercises', () => {
    expect(readSet(typed('', '12'), 'bodyweight')).toEqual(set(0, 12))
    expect(readSet(typed('', '60'), 'time')).toEqual(set(0, 60))
  })
})

describe('withExtraSet', () => {
  test('copies the set before it, but not how hard it was', () => {
    const [draft] = draftOf(workout([exercise([set(60, 8, { rpe: 9 })])]))
    expect(withExtraSet(draft!).sets[1]).toEqual(typed('60', '8'))
  })
})

describe('moveToDay', () => {
  test('keeps the time of day', () => {
    expect(moveToDay(at(7, 18, 30), '2026-12-03')).toBe(at(3, 18, 30))
    expect(moveToDay(at(31, 18), '2026-11-30')).toBe(new Date(2026, 10, 30, 18).getTime())
  })
})

describe('applyEdit', () => {
  test('saving without changes gives the same workout', () => {
    const original = workout([exercise([set(40, 10, { warmup: true }), set(67.5, 8, { rpe: 9 })]), exercise([])])
    expect(applyEdit(original, draftOf(original), '2026-12-07', asWeight)).toEqual({ ok: true, workout: original })
  })

  test('moves the day and keeps the length', () => {
    const original = workout([exercise([set(60, 8)])])
    const result = applyEdit(original, draftOf(original), '2026-12-05', asWeight)
    expect(result).toMatchObject({ ok: true, workout: { startedAt: at(5, 18), finishedAt: at(5, 19) } })
  })

  test('finishes a workout logged afterwards, without a length', () => {
    const started = workout([exercise([set(60, 8)])], { finishedAt: null })
    const result = applyEdit(started, draftOf(started), '2026-12-07', asWeight)
    expect(result).toMatchObject({ ok: true, workout: { startedAt: at(7, 18), finishedAt: at(7, 18) } })
  })

  test('refuses a half-written set and a workout without sets', () => {
    const original = workout([exercise([])])
    expect(applyEdit(original, [{ ...exercise([]), sets: [typed('', '8')] }], '2026-12-07', asWeight)).toEqual({ ok: false, reason: 'invalid' })
    expect(applyEdit(original, draftOf(original), '2026-12-07', asWeight)).toEqual({ ok: false, reason: 'empty' })
  })
})
