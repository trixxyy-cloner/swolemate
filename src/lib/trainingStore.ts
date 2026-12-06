import { collection, deleteDoc, doc, setDoc, type DocumentReference } from 'firebase/firestore'
import type { Exercise } from './exercises.ts'
import { db } from './firebase.ts'
import type { Template } from './templates.ts'
import type { Workout } from './workout.ts'

export type TrainingCollection = 'exercises' | 'templates' | 'workouts'

function ref(uid: string, name: TrainingCollection, id: string): DocumentReference {
  return doc(db, 'users', uid, name, id)
}

/** A new document id, made on the phone so it works offline. */
export function newId(uid: string, name: TrainingCollection): string {
  return doc(collection(db, 'users', uid, name)).id
}

// Offline a write waits for signal, but Firestore shows it locally at once, so nothing awaits it.
function fireAndForget(write: Promise<void>, what: string) {
  write.catch((error: unknown) => console.error(`Could not save ${what}`, error))
}

export function saveTemplate(uid: string, { id, ...data }: Template) {
  fireAndForget(setDoc(ref(uid, 'templates', id), data), 'template')
}

export function deleteTemplate(uid: string, id: string) {
  fireAndForget(deleteDoc(ref(uid, 'templates', id)), 'template deletion')
}

export function saveWorkout(uid: string, { id, ...data }: Workout) {
  fireAndForget(setDoc(ref(uid, 'workouts', id), data), 'workout')
}

export function deleteWorkout(uid: string, id: string) {
  fireAndForget(deleteDoc(ref(uid, 'workouts', id)), 'workout deletion')
}

export function saveCustomExercise(uid: string, { id, name, muscle, equipment, kind }: Exercise) {
  fireAndForget(setDoc(ref(uid, 'exercises', id), { name, muscle, equipment, kind }), 'exercise')
}
