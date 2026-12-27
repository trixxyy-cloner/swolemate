import { collection, doc, type DocumentReference } from 'firebase/firestore'
import { db } from './firebase.ts'

/** The collections under users/{uid}. */
export type CollectionName =
  | 'exercises'
  | 'templates'
  | 'workouts'
  | 'foods'
  | 'recipes'
  | 'meals'
  | 'supplements'
  | 'supplementDays'
  | 'bodyMetrics'
  | 'cardio'
  | 'photos'
  | 'photoFiles'

export function docRef(uid: string, name: CollectionName, id: string): DocumentReference {
  return doc(db, 'users', uid, name, id)
}

/** A new document id, made on the phone so it works offline. */
export function newId(uid: string, name: CollectionName): string {
  return doc(collection(db, 'users', uid, name)).id
}

// Offline a write waits for signal, but Firestore shows it locally at once, so nothing awaits it.
export function fireAndForget(write: Promise<void>, what: string) {
  write.catch((error: unknown) => console.error(`Could not save ${what}`, error))
}
