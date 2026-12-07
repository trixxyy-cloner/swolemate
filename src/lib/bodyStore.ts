import { deleteDoc, setDoc } from 'firebase/firestore'
import type { BodyDay } from './body.ts'
import { docRef, fireAndForget } from './store.ts'

export function saveBodyDay(uid: string, { date, ...data }: BodyDay) {
  fireAndForget(setDoc(docRef(uid, 'bodyMetrics', date), data), 'weight')
}

export function deleteBodyDay(uid: string, date: string) {
  fireAndForget(deleteDoc(docRef(uid, 'bodyMetrics', date)), 'weight deletion')
}
