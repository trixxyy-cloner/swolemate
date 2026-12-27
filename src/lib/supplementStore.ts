import { deleteDoc, deleteField, setDoc } from 'firebase/firestore'
import { docRef, fireAndForget } from './store.ts'
import type { Supplement } from './supplements.ts'

export function saveSupplement(uid: string, { id, ...data }: Supplement) {
  fireAndForget(setDoc(docRef(uid, 'supplements', id), data), 'supplement')
}

export function deleteSupplement(uid: string, id: string) {
  fireAndForget(deleteDoc(docRef(uid, 'supplements', id)), 'supplement deletion')
}

/** Merges into the day, so ticks made in quick succession or on another phone are never overwritten. */
export function saveTaken(uid: string, date: string, id: string, taken: boolean) {
  fireAndForget(
    setDoc(docRef(uid, 'supplementDays', date), { taken: { [id]: taken ? true : deleteField() } }, { merge: true }),
    'supplement tick',
  )
}
