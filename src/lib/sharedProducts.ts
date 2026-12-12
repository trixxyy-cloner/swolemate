import { doc, getDoc, setDoc } from 'firebase/firestore'
import { db } from './firebase.ts'
import { parseFood, type Food } from './foods.ts'
import { fireAndForget } from './store.ts'

// products/{barcode} is shared by everyone who uses the app: a product one person filled in
// is found by the next one who scans it. Open Food Facts lacks many Swedish products.

/** A shared product as a food of one's own, made the same way as a scanned one. */
export function foodFromShared(code: string, data: unknown, now: number): Food | null {
  const food = parseFood(`off-${code}`, data)
  return food && { ...food, source: 'off', favourite: false, createdAt: now, barcode: code }
}

/** What is shared: only the product, never anything about the person's own use of it. */
export function sharedData(uid: string, food: Food, now: number) {
  return { name: food.name, per100: food.per100, packageGrams: food.packageGrams, by: uid, updatedAt: now }
}

/** Null when nobody has shared it, and also when the lookup fails, so Open Food Facts still gets asked. */
export async function lookupShared(code: string): Promise<Food | null> {
  try {
    const snapshot = await getDoc(doc(db, 'products', code))
    return snapshot.exists() ? foodFromShared(code, snapshot.data(), Date.now()) : null
  } catch (error) {
    console.error('Could not look up the shared product', error)
    return null
  }
}

export function shareProduct(uid: string, food: Food) {
  if (food.barcode === null) return
  fireAndForget(setDoc(doc(db, 'products', food.barcode), sharedData(uid, food, Date.now())), 'shared product')
}
