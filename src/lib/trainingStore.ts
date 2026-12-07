import { deleteDoc, setDoc } from 'firebase/firestore'
import type { Exercise } from './exercises.ts'
import { docRef, fireAndForget } from './store.ts'
import type { Template } from './templates.ts'
import type { Workout } from './workout.ts'

export function saveTemplate(uid: string, { id, ...data }: Template) {
  fireAndForget(setDoc(docRef(uid, 'templates', id), data), 'template')
}

export function deleteTemplate(uid: string, id: string) {
  fireAndForget(deleteDoc(docRef(uid, 'templates', id)), 'template deletion')
}

export function saveWorkout(uid: string, { id, ...data }: Workout) {
  fireAndForget(setDoc(docRef(uid, 'workouts', id), data), 'workout')
}

export function deleteWorkout(uid: string, id: string) {
  fireAndForget(deleteDoc(docRef(uid, 'workouts', id)), 'workout deletion')
}

export function saveCustomExercise(uid: string, { id, name, muscle, equipment, kind }: Exercise) {
  fireAndForget(setDoc(docRef(uid, 'exercises', id), { name, muscle, equipment, kind }), 'exercise')
}
