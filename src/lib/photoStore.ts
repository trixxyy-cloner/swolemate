import { Bytes, getDoc, writeBatch } from 'firebase/firestore'
import { db } from './firebase.ts'
import { toImageSrc } from './photos.ts'
import type { ShrunkImage } from './shrinkImage.ts'
import { docRef, fireAndForget, newId } from './store.ts'

/** The list entry and the full picture are written together, so one never exists without the other. */
export function savePhoto(uid: string, date: string, { full, thumb }: ShrunkImage) {
  const id = newId(uid, 'photos')
  const batch = writeBatch(db)
  batch.set(docRef(uid, 'photos', id), { date, thumb: Bytes.fromUint8Array(thumb), createdAt: Date.now() })
  batch.set(docRef(uid, 'photoFiles', id), { image: Bytes.fromUint8Array(full) })
  fireAndForget(batch.commit(), 'photo')
}

export function deletePhoto(uid: string, id: string) {
  const batch = writeBatch(db)
  batch.delete(docRef(uid, 'photos', id))
  batch.delete(docRef(uid, 'photoFiles', id))
  fireAndForget(batch.commit(), 'photo deletion')
}

/** The full picture, or null when it is missing. Rejects without a connection if it was never opened here. */
export async function loadFullImage(uid: string, id: string): Promise<string | null> {
  const snapshot = await getDoc(docRef(uid, 'photoFiles', id))
  return toImageSrc(snapshot.data()?.image)
}
