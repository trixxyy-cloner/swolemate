import { deleteDoc, setDoc } from 'firebase/firestore'
import type { CardioSession } from './cardio.ts'
import { docRef, fireAndForget } from './store.ts'

export function saveCardio(uid: string, { id, ...data }: CardioSession) {
  fireAndForget(setDoc(docRef(uid, 'cardio', id), data), 'cardio')
}

export function deleteCardio(uid: string, id: string) {
  fireAndForget(deleteDoc(docRef(uid, 'cardio', id)), 'cardio deletion')
}
