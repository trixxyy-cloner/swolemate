import { deleteDoc, deleteField, setDoc } from 'firebase/firestore'
import type { Food } from './foods.ts'
import type { MealEntry } from './meals.ts'
import type { Recipe } from './recipes.ts'
import { docRef, fireAndForget } from './store.ts'

/** Merges into the day, so entries added in quick succession or on another phone are never overwritten. */
export function saveEntries(uid: string, date: string, entries: MealEntry[]) {
  if (entries.length === 0) return
  const byId = Object.fromEntries(entries.map(({ id, ...data }) => [id, data]))
  fireAndForget(setDoc(docRef(uid, 'meals', date), { entries: byId }, { merge: true }), 'meal')
}

export function deleteEntry(uid: string, date: string, entryId: string) {
  fireAndForget(setDoc(docRef(uid, 'meals', date), { entries: { [entryId]: deleteField() } }, { merge: true }), 'meal deletion')
}

export function saveTrainingDay(uid: string, date: string, trainingDay: boolean) {
  fireAndForget(setDoc(docRef(uid, 'meals', date), { trainingDay }, { merge: true }), 'training day')
}

export function saveFood(uid: string, { id, ...data }: Food) {
  fireAndForget(setDoc(docRef(uid, 'foods', id), data), 'food')
}

export function deleteFood(uid: string, id: string) {
  fireAndForget(deleteDoc(docRef(uid, 'foods', id)), 'food deletion')
}

/** A food from the database is only stored while it is a favourite; the person's own foods always are. */
export function saveFavourite(uid: string, food: Food, favourite: boolean) {
  if (food.source === 'slv' && !favourite) deleteFood(uid, food.id)
  else saveFood(uid, { ...food, favourite, createdAt: food.createdAt || Date.now() })
}

export function saveRecipe(uid: string, { id, ...data }: Recipe) {
  fireAndForget(setDoc(docRef(uid, 'recipes', id), data), 'recipe')
}

export function deleteRecipe(uid: string, id: string) {
  fireAndForget(deleteDoc(docRef(uid, 'recipes', id)), 'recipe deletion')
}
