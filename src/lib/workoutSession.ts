import { afterSet, logSet, removeExercise, removeLastSet, setRpe, workingSets, type LoggedSet, type Workout } from './workout.ts'

/**
 * The running workout plus where the screen is. In a superset the screen jumps to the partner exercise
 * right after a set, so `lastLogged` remembers where that set went: undo and RPE must act on it.
 */
export type Session = { workout: Workout; index: number; lastLogged: number | null }

export function openSession(workout: Workout): Session {
  const firstWithSetsLeft = workout.exercises.findIndex((e) => workingSets(e).length < e.plannedSets)
  return { workout, index: Math.max(0, firstWithSetsLeft), lastLogged: null }
}

export function goToExercise(session: Session, index: number): Session {
  return { ...session, index, lastLogged: null }
}

/** The exercise undo and RPE act on: the set just logged, else the one on screen. */
export function lastSetTarget(session: Session): number {
  return session.lastLogged ?? session.index
}

export function logInSession(session: Session, set: LoggedSet): { session: Session; rest: boolean } {
  const workout = logSet(session.workout, session.index, set)
  const { next, rest } = afterSet(workout, session.index)
  return { session: { workout, index: next, lastLogged: session.index }, rest }
}

/** Removes the set just logged and goes back to its exercise, so it can be logged again. */
export function undoInSession(session: Session): Session {
  const target = lastSetTarget(session)
  return { workout: removeLastSet(session.workout, target), index: target, lastLogged: null }
}

export function rpeInSession(session: Session, rpe: number | null): Session {
  return { ...session, workout: setRpe(session.workout, lastSetTarget(session), rpe) }
}

export function removeExerciseInSession(session: Session, removed: number): Session {
  const shift = (i: number) => (i > removed ? i - 1 : i)
  const workout = removeExercise(session.workout, removed)
  return {
    workout,
    index: Math.max(0, Math.min(shift(session.index), workout.exercises.length - 1)),
    lastLogged: session.lastLogged === null || session.lastLogged === removed ? null : shift(session.lastLogged),
  }
}
