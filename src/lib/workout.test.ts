import { describe, expect, test } from 'vitest'
import type { Template } from './templates.ts'
import {
  addExercise,
  afterSet,
  formatClock,
  formatKg,
  formatSets,
  lastTime,
  logSet,
  parseWorkout,
  removeExercise,
  removeLastSet,
  restRemaining,
  setRpe,
  startWorkout,
  startingValues,
  workingSets,
  workoutVolume,
  type LoggedSet,
  type Workout,
  type WorkoutExercise,
} from './workout.ts'

const set = (weight: number, reps: number, warmup = false): LoggedSet => ({ weight, reps, rpe: null, warmup })

const exercise = (exerciseId: string, sets: LoggedSet[] = [], plannedSets = 3, supersetGroup: number | null = null): WorkoutExercise => ({
  exerciseId,
  plannedSets,
  plannedReps: 8,
  supersetGroup,
  sets,
})

const workout = (exercises: WorkoutExercise[], extra: Partial<Workout> = {}): Workout => ({
  id: 'w',
  name: 'Push',
  templateId: null,
  startedAt: 100,
  finishedAt: 200,
  restSeconds: 90,
  exercises,
  ...extra,
})

const template: Template = {
  id: 't',
  name: 'Pull',
  restSeconds: 120,
  createdAt: 0,
  exercises: [{ exerciseId: 'row', sets: 4, reps: 8, supersetGroup: null }],
}

describe('parseWorkout', () => {
  test('reads a stored workout', () => {
    const { id: _id, ...stored } = workout([exercise('a', [set(60, 8)])])
    expect(parseWorkout('w', stored)).toEqual(workout([exercise('a', [set(60, 8)])]))
  })

  test('without a start time it is skipped', () => {
    expect(parseWorkout('w', { name: 'x' })).toBeNull()
  })

  test('bad sets and exercises are dropped one by one', () => {
    const parsed = parseWorkout('w', {
      startedAt: 1,
      exercises: [{ exerciseId: 'a', sets: [{ weight: 60, reps: 8, rpe: 42, warmup: 'yes' }, { weight: -1, reps: 8 }] }, { sets: [] }],
    })
    expect(parsed).toMatchObject({ name: 'Pass', finishedAt: null, restSeconds: 90, templateId: null })
    expect(parsed?.exercises).toEqual([
      { exerciseId: 'a', plannedSets: 3, plannedReps: 10, supersetGroup: null, sets: [{ weight: 60, reps: 8, rpe: null, warmup: false }] },
    ])
  })
})

describe('startWorkout', () => {
  test('from a template, with its own copy of the plan', () => {
    const w = startWorkout('w', template, 50)
    expect(w).toEqual({
      id: 'w',
      name: 'Pull',
      templateId: 't',
      startedAt: 50,
      finishedAt: null,
      restSeconds: 120,
      exercises: [{ exerciseId: 'row', plannedSets: 4, plannedReps: 8, supersetGroup: null, sets: [] }],
    })
    template.exercises[0]!.sets = 9
    expect(w.exercises[0]!.plannedSets).toBe(4)
    template.exercises[0]!.sets = 4
  })

  test('empty', () => {
    expect(startWorkout('w', null, 50)).toMatchObject({ name: 'Eget pass', templateId: null, restSeconds: 90, exercises: [] })
  })
})

test('logging and undoing sets never changes the original', () => {
  const w = workout([exercise('a')])
  const logged = logSet(w, 0, set(60, 8))
  expect(logged.exercises[0]!.sets).toEqual([set(60, 8)])
  expect(w.exercises[0]!.sets).toEqual([])
  expect(removeLastSet(logged, 0).exercises[0]!.sets).toEqual([])
})

test('RPE goes on the last set', () => {
  const w = workout([exercise('a', [set(60, 8), set(60, 8)])])
  expect(setRpe(w, 0, 8).exercises[0]!.sets.map((s) => s.rpe)).toEqual([null, 8])
  expect(setRpe(workout([exercise('a')]), 0, 8).exercises[0]!.sets).toEqual([])
})

test('added exercises use 3 sets, and removing one breaks up its superset', () => {
  expect(addExercise(workout([]), 'a', 'weight').exercises[0]).toEqual({
    exerciseId: 'a',
    plannedSets: 3,
    plannedReps: 10,
    supersetGroup: null,
    sets: [],
  })
  const w = workout([exercise('a', [], 3, 1), exercise('b', [], 3, 1)])
  expect(removeExercise(w, 0).exercises.map((e) => e.supersetGroup)).toEqual([null])
})

test('warm-up sets are not working sets', () => {
  expect(workingSets(exercise('a', [set(40, 10, true), set(60, 8)]))).toEqual([set(60, 8)])
})

describe('afterSet', () => {
  test('a normal exercise rests and stays', () => {
    const w = workout([exercise('a', [set(60, 8)]), exercise('b')])
    expect(afterSet(w, 0)).toEqual({ next: 0, rest: true })
  })

  test('a warm-up set moves straight on without rest', () => {
    expect(afterSet(workout([exercise('a', [set(40, 10, true)])]), 0)).toEqual({ next: 0, rest: false })
  })

  test('in a superset: A goes to B without rest, B rests and goes back to A', () => {
    const afterA = workout([exercise('a', [set(60, 8)], 3, 1), exercise('b', [], 3, 1)])
    expect(afterSet(afterA, 0)).toEqual({ next: 1, rest: false })
    const afterB = workout([exercise('a', [set(60, 8)], 3, 1), exercise('b', [set(20, 12)], 3, 1)])
    expect(afterSet(afterB, 1)).toEqual({ next: 0, rest: true })
  })

  test('when one exercise of a superset is done, the other continues alone', () => {
    const w = workout([exercise('a', [set(60, 8), set(60, 8)], 3, 1), exercise('b', [set(20, 12), set(20, 12)], 2, 1)])
    expect(afterSet(w, 1)).toEqual({ next: 0, rest: true })
    const aAlone = logSet(w, 0, set(60, 8))
    expect(afterSet(aAlone, 0)).toEqual({ next: 0, rest: true })
  })
})

describe('lastTime', () => {
  test('working sets from the latest finished workout with the exercise', () => {
    const old = workout([exercise('a', [set(60, 8)])], { id: 'old', startedAt: 1 })
    const recent = workout([exercise('a', [set(40, 10, true), set(65, 8), set(65, 7)])], { id: 'recent', startedAt: 5 })
    const other = workout([exercise('b', [set(10, 10)])], { id: 'other', startedAt: 9 })
    expect(lastTime([old, recent, other], 'a', 'now')).toEqual([set(65, 8), set(65, 7)])
  })

  test('skips the current workout, unfinished ones and ones with only warm-ups', () => {
    const current = workout([exercise('a', [set(70, 8)])], { id: 'now', startedAt: 9 })
    const unfinished = workout([exercise('a', [set(70, 8)])], { id: 'u', startedAt: 8, finishedAt: null })
    const warmOnly = workout([exercise('a', [set(40, 10, true)])], { id: 'warm', startedAt: 7 })
    expect(lastTime([current, unfinished, warmOnly], 'a', 'now')).toBeNull()
  })
})

describe('startingValues', () => {
  test('continues from the set just logged', () => {
    expect(startingValues(exercise('a', [set(62.5, 7)]), [set(60, 8)], 'weight')).toEqual({ weight: 62.5, reps: 7 })
  })

  test('otherwise last time’s weight with the planned reps', () => {
    expect(startingValues(exercise('a'), [set(67.5, 6)], 'weight')).toEqual({ weight: 67.5, reps: 8 })
  })

  test('first time: the empty bar, or no extra weight for bodyweight and timed exercises', () => {
    expect(startingValues(exercise('a'), null, 'weight')).toEqual({ weight: 20, reps: 8 })
    expect(startingValues(exercise('a'), null, 'bodyweight')).toEqual({ weight: 0, reps: 8 })
    expect(startingValues(exercise('a'), null, 'time')).toEqual({ weight: 0, reps: 8 })
  })
})

describe('formatting', () => {
  test('kilos with a decimal comma', () => {
    expect(formatKg(67.5)).toBe('67,5')
    expect(formatKg(70)).toBe('70')
    expect(formatKg(1.25)).toBe('1,25')
  })

  test('sets with the same weight are grouped', () => {
    expect(formatSets([set(67.5, 8), set(67.5, 8), set(67.5, 7)], 'weight')).toBe('67,5 kg × 8, 8, 7')
    expect(formatSets([set(60, 8), set(60, 8), set(62.5, 6)], 'weight')).toBe('60 kg × 8, 8; 62,5 kg × 6')
  })

  test('bodyweight and timed sets', () => {
    expect(formatSets([set(0, 10), set(0, 8)], 'bodyweight')).toBe('Kroppsvikt × 10, 8')
    expect(formatSets([set(10, 6)], 'bodyweight')).toBe('+10 kg × 6')
    expect(formatSets([set(0, 60), set(0, 45)], 'time')).toBe('60 s, 45 s')
  })

  test('the rest clock', () => {
    expect(formatClock(65)).toBe('1:05')
    expect(formatClock(0)).toBe('0:00')
  })
})

test('rest is counted from an end time, so it is right after the phone has slept', () => {
  expect(restRemaining(10_000, 0)).toBe(10)
  expect(restRemaining(10_000, 9_200)).toBe(1)
  expect(restRemaining(10_000, 60_000)).toBe(0)
})

test('volume counts working sets only', () => {
  expect(workoutVolume(workout([exercise('a', [set(40, 10, true), set(60, 8), set(60, 8)])]))).toBe(960)
})

describe('startingValues with a suggested weight', () => {
  test('the first set starts at the suggested weight', () => {
    expect(startingValues(exercise('a'), [set(80, 8)], 'weight', 82.5)).toEqual({ weight: 82.5, reps: 8 })
  })

  test('once a set is logged, the steppers follow that set instead', () => {
    expect(startingValues(exercise('a', [set(80, 8)]), [set(80, 8)], 'weight', 82.5)).toEqual({ weight: 80, reps: 8 })
  })
})
