import { describe, expect, test } from 'vitest'
import {
  chartAxis,
  estimatedOneRepMax,
  exerciseSessions,
  loggedExercises,
  newRecords,
  personalRecords,
  progressionSuggestion,
  roundHalf,
} from './progress.ts'
import type { LoggedSet, Workout, WorkoutExercise } from './workout.ts'

const set = (weight: number, reps: number, warmup = false): LoggedSet => ({ weight, reps, rpe: null, warmup })
const ex = (exerciseId: string, sets: LoggedSet[], plannedSets = 3, plannedReps = 8): WorkoutExercise => ({
  exerciseId,
  plannedSets,
  plannedReps,
  supersetGroup: null,
  sets,
})
const workout = (id: string, startedAt: number, exercises: WorkoutExercise[], finished = true): Workout => ({
  id,
  name: 'Pass',
  templateId: null,
  startedAt,
  finishedAt: finished ? startedAt + 1 : null,
  restSeconds: 90,
  exercises,
})

describe('estimatedOneRepMax (Epley)', () => {
  test('weight × (1 + reps / 30)', () => {
    expect(estimatedOneRepMax(100, 5)).toBeCloseTo(116.67, 2)
  })

  test('a single rep is the weight itself, no reps is nothing', () => {
    expect(estimatedOneRepMax(100, 1)).toBe(100)
    expect(estimatedOneRepMax(100, 0)).toBe(0)
  })

  test('rounds to half kilos for display', () => {
    expect(roundHalf(116.67)).toBe(116.5)
    expect(roundHalf(98.8)).toBe(99)
  })
})

describe('exerciseSessions', () => {
  test('one per finished workout with working sets, oldest first, best set by 1RM', () => {
    const sessions = exerciseSessions(
      [
        workout('b', 20, [ex('bench', [set(40, 10, true), set(80, 6), set(85, 3)])]),
        workout('a', 10, [ex('bench', [set(75, 8)])]),
        workout('c', 30, [ex('bench', [set(40, 10, true)])]),
        workout('d', 40, [ex('bench', [set(90, 1)])], false),
      ],
      'bench',
    )
    expect(sessions.map((s) => s.workoutId)).toEqual(['a', 'b'])
    expect(sessions[1]!.best).toMatchObject({ weight: 80, reps: 6 })
    expect(sessions[1]!.sets).toEqual([set(80, 6), set(85, 3)])
  })

  test('no sessions for an exercise never done', () => {
    expect(exerciseSessions([], 'bench')).toEqual([])
  })
})

describe('personalRecords', () => {
  test('heaviest lift (more reps wins a tie) and best estimated 1RM', () => {
    const sessions = exerciseSessions(
      [workout('a', 10, [ex('bench', [set(85, 3), set(80, 8)])]), workout('b', 20, [ex('bench', [set(85, 5)])])],
      'bench',
    )
    const records = personalRecords(sessions)
    expect(records.heaviest).toEqual({ weight: 85, reps: 5, date: 20 })
    expect(records.bestE1rm).toMatchObject({ weight: 80, reps: 8, date: 10 })
  })

  test('nothing logged, no records', () => {
    expect(personalRecords([])).toEqual({ heaviest: null, bestE1rm: null })
  })
})

describe('newRecords', () => {
  const before = workout('a', 10, [ex('bench', [set(80, 5)]), ex('row', [set(60, 8)])])

  test('a heavier weight, or the same weight for more reps, is a record', () => {
    const now = workout('b', 20, [ex('bench', [set(82.5, 3)]), ex('row', [set(60, 9)])])
    expect(newRecords([before, now], now)).toEqual([
      { exerciseId: 'bench', weight: 82.5, reps: 3 },
      { exerciseId: 'row', weight: 60, reps: 9 },
    ])
  })

  test('matching the old best is not a record', () => {
    const now = workout('b', 20, [ex('bench', [set(80, 5)])])
    expect(newRecords([before, now], now)).toEqual([])
  })

  test('the first time doing an exercise is not a record', () => {
    const now = workout('b', 20, [ex('squat', [set(100, 5)])])
    expect(newRecords([before, now], now)).toEqual([])
  })

  test('only workouts started earlier count as the old best', () => {
    const later = workout('c', 30, [ex('bench', [set(100, 5)])])
    const now = workout('b', 20, [ex('bench', [set(82.5, 5)])])
    expect(newRecords([before, now, later], now)).toEqual([{ exerciseId: 'bench', weight: 82.5, reps: 5 }])
  })
})

describe('progressionSuggestion', () => {
  const hit = (id: string, at: number, weight: number) => workout(id, at, [ex('bench', [set(weight, 8), set(weight, 8), set(weight, 8)])])

  test('all planned reps two sessions in a row at the same weight → 2.5 kg more', () => {
    expect(progressionSuggestion([hit('a', 10, 80), hit('b', 20, 80)], 'bench', 'now')).toBe(82.5)
  })

  test('follows the step chosen for the exercise', () => {
    expect(progressionSuggestion([hit('a', 10, 13), hit('b', 20, 13)], 'bench', 'now', 1)).toBe(14)
  })

  test('a missed rep in either session, no suggestion', () => {
    const missed = workout('b', 20, [ex('bench', [set(80, 8), set(80, 8), set(80, 7)])])
    expect(progressionSuggestion([hit('a', 10, 80), missed], 'bench', 'now')).toBeNull()
  })

  test('fewer sets than planned, no suggestion', () => {
    const short = workout('b', 20, [ex('bench', [set(80, 8), set(80, 8)])])
    expect(progressionSuggestion([hit('a', 10, 80), short], 'bench', 'now')).toBeNull()
  })

  test('different weights in the two sessions, no suggestion', () => {
    expect(progressionSuggestion([hit('a', 10, 77.5), hit('b', 20, 80)], 'bench', 'now')).toBeNull()
  })

  test('only one session, or bodyweight with no extra weight, no suggestion', () => {
    expect(progressionSuggestion([hit('b', 20, 80)], 'bench', 'now')).toBeNull()
    expect(progressionSuggestion([hit('a', 10, 0), hit('b', 20, 0)], 'bench', 'now')).toBeNull()
  })

  test('the running workout is left out', () => {
    expect(progressionSuggestion([hit('a', 10, 80), hit('now', 20, 80)], 'bench', 'now')).toBeNull()
  })
})

test('logged exercises, most recently done first', () => {
  const list = loggedExercises([
    workout('a', 10, [ex('bench', [set(80, 5)]), ex('row', [set(60, 8)])]),
    workout('b', 20, [ex('bench', [set(80, 5)]), ex('curl', [set(10, 10, true)])]),
  ])
  expect(list).toEqual([
    { exerciseId: 'bench', lastDate: 20 },
    { exerciseId: 'row', lastDate: 10 },
  ])
})

describe('chartAxis', () => {
  const isMultiple = (n: number, step: number) => Math.abs(n / step - Math.round(n / step)) < 1e-9

  test('round tick values that cover the data', () => {
    const { min, max, ticks } = chartAxis([116.5, 119.5])
    expect(min).toBeLessThanOrEqual(116.5)
    expect(max).toBeGreaterThanOrEqual(119.5)
    expect(ticks[0]).toBe(min)
    expect(ticks.at(-1)).toBe(max)
    const step = ticks[1]! - ticks[0]!
    expect([1, 2, 2.5, 5, 10, 20, 25, 50]).toContain(step)
    for (const t of ticks) expect(isMultiple(t, step)).toBe(true)
  })

  test('whole numbers for reps', () => {
    expect(chartAxis([9, 12]).ticks.every(Number.isInteger)).toBe(true)
  })

  test('a flat line still gets a range', () => {
    const { min, max } = chartAxis([100, 100])
    expect(max).toBeGreaterThan(min)
  })

  test('never goes below zero', () => {
    expect(chartAxis([0, 0]).min).toBe(0)
    expect(chartAxis([1, 2]).min).toBeGreaterThanOrEqual(0)
  })
})
