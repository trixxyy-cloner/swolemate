import { describe, expect, test } from 'vitest'
import type { LoggedSet, Workout, WorkoutExercise } from './workout.ts'
import { goToExercise, logInSession, openSession, removeExerciseInSession, rpeInSession, undoInSession } from './workoutSession.ts'

const set = (weight: number, reps: number): LoggedSet => ({ weight, reps, rpe: null, warmup: false })
const exercise = (exerciseId: string, sets: LoggedSet[] = [], supersetGroup: number | null = null): WorkoutExercise => ({
  exerciseId,
  plannedSets: 3,
  plannedReps: 8,
  supersetGroup,
  sets,
})
const workout = (exercises: WorkoutExercise[]): Workout => ({
  id: 'w',
  name: 'Push',
  templateId: null,
  startedAt: 0,
  finishedAt: null,
  restSeconds: 90,
  exercises,
})
const supersetAB = () => openSession(workout([exercise('a', [], 1), exercise('b', [], 1)]))

test('logging in a superset moves on and remembers where the set went', () => {
  const { session, rest } = logInSession(supersetAB(), set(60, 8))
  expect(session.index).toBe(1)
  expect(session.lastLogged).toBe(0)
  expect(rest).toBe(false)
})

describe('after the screen jumped to the other exercise of a superset', () => {
  test('undo removes the set just logged, not one from the exercise on screen', () => {
    const afterA = logInSession(supersetAB(), set(60, 8)).session
    const afterB = logInSession(afterA, set(20, 12)).session
    expect(afterB.index).toBe(0)
    const undone = undoInSession(afterB)
    expect(undone.workout.exercises.map((e) => e.sets.length)).toEqual([1, 0])
    expect(undone.index).toBe(1)
  })

  test('RPE goes on the set just logged', () => {
    const afterA = logInSession(supersetAB(), set(60, 8)).session
    const rated = rpeInSession(afterA, 9)
    expect(rated.workout.exercises[0]!.sets[0]!.rpe).toBe(9)
    expect(rated.workout.exercises[1]!.sets).toEqual([])
  })
})

test('picking an exercise by hand makes undo and RPE follow the screen again', () => {
  const afterA = logInSession(supersetAB(), set(60, 8)).session
  const moved = goToExercise(afterA, 0)
  expect(moved.lastLogged).toBeNull()
  expect(undoInSession(moved).workout.exercises[0]!.sets).toEqual([])
})

test('removing an earlier exercise keeps the same exercise on screen', () => {
  const session = goToExercise(openSession(workout([exercise('a'), exercise('b'), exercise('c')])), 2)
  const removed = removeExerciseInSession(session, 0)
  expect(removed.workout.exercises[removed.index]!.exerciseId).toBe('c')
})

test('removing the exercise the last set went to forgets it', () => {
  const afterA = logInSession(openSession(workout([exercise('a'), exercise('b')])), set(60, 8)).session
  const moved = { ...afterA, index: 1 }
  expect(removeExerciseInSession(moved, 0).lastLogged).toBeNull()
})
