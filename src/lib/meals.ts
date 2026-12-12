import { dateKey } from './dates.ts'
import { parseNutrients, scale, type Food, type Nutrients } from './foods.ts'
import { decimal, t } from './i18n.ts'
import { recipePerPortion, type Recipe } from './recipes.ts'
import { isRecord } from './templates.ts'

export const MEALS = [
  { id: 'frukost', label: 'Frukost' },
  { id: 'lunch', label: 'Lunch' },
  { id: 'middag', label: 'Middag' },
  { id: 'mellanmal', label: 'Mellanmål' },
] as const
export type Meal = (typeof MEALS)[number]['id']

/** Something that can be logged. `per` is per 100 g for a food and per portion for a recipe. */
export type LogItem = { kind: 'food' | 'recipe'; refId: string; name: string; per: Nutrients }

/** Keeps name and nutrients as they were when logged, so later edits never change what was eaten. */
export type MealEntry = LogItem & {
  id: string
  meal: Meal
  /** Grams for a food, portions for a recipe. */
  amount: number
  createdAt: number
}

export type MealDay = {
  date: string
  /** In the order they were logged. */
  entries: MealEntry[]
  /** Chosen by hand; null = follow the workouts. */
  trainingDay: boolean | null
}

export const AMOUNT_LIMITS = { food: [1, 5000], recipe: [0.25, 20] } as const
export const AMOUNT_STEP = { food: 10, recipe: 0.5 } as const
export const DEFAULT_AMOUNT = { food: 100, recipe: 1 } as const

export function foodItem(food: Food): LogItem {
  return { kind: 'food', refId: food.id, name: food.name, per: food.per100 }
}

export function recipeItem(recipe: Recipe, ownFoods: Food[]): LogItem {
  return { kind: 'recipe', refId: recipe.id, name: recipe.name, per: recipePerPortion(recipe, ownFoods) }
}

export function itemNutrients(item: LogItem, amount: number): Nutrients {
  return scale(item.per, item.kind === 'food' ? amount / 100 : amount)
}

export function entryNutrients(entry: MealEntry): Nutrients {
  return itemNutrients(entry, entry.amount)
}

export function formatAmount(kind: LogItem['kind'], amount: number): string {
  const text = decimal(amount)
  if (kind === 'food') return `${text} g`
  return amount === 1 ? t('{n} portion', { n: text }) : t('{n} portioner', { n: text })
}

function isMeal(value: unknown): value is Meal {
  return MEALS.some((m) => m.id === value)
}

function parseEntry(id: string, data: unknown): MealEntry | null {
  if (!isRecord(data)) return null
  const per = parseNutrients(data.per)
  const { meal, kind, refId, name, amount, createdAt } = data
  if (per === null || !isMeal(meal) || typeof refId !== 'string' || typeof name !== 'string') return null
  if (kind !== 'food' && kind !== 'recipe') return null
  if (typeof amount !== 'number' || !(amount > 0)) return null
  return { id, meal, kind, refId, name, per, amount, createdAt: typeof createdAt === 'number' ? createdAt : 0 }
}

export function parseMealDay(id: string, data: unknown): MealDay | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(id) || !isRecord(data)) return null
  const raw = isRecord(data.entries) ? Object.entries(data.entries) : []
  return {
    date: id,
    entries: raw
      .map(([entryId, value]) => parseEntry(entryId, value))
      .filter((e) => e !== null)
      .sort((a, b) => a.createdAt - b.createdAt || a.id.localeCompare(b.id)),
    trainingDay: typeof data.trainingDay === 'boolean' ? data.trainingDay : null,
  }
}

/**
 * The entries of another day (or one of its meals), ready to save on a new day. The id is made from the
 * source, so copying twice writes the same entries again instead of doubling them.
 */
export function copyEntries(source: MealDay, meal: Meal | null, now: number): MealEntry[] {
  return source.entries
    .filter((e) => meal === null || e.meal === meal)
    .map((e, index) => ({ ...e, id: `${source.date}_${e.id.split('_').at(-1)}`, createdAt: now + index }))
}

/** What was eaten lately, each food or recipe once, latest first, as it was last logged. */
export function recentItems(days: MealDay[], limit: number): MealEntry[] {
  const seen = new Set<string>()
  return days
    .flatMap((d) => d.entries)
    .sort((a, b) => b.createdAt - a.createdAt)
    .filter((e) => {
      if (seen.has(e.refId)) return false
      seen.add(e.refId)
      return true
    })
    .slice(0, limit)
}

export type QuickAmount = { label: string; grams: number }

/** One-tap amounts for a food. An amount that comes up twice is only offered once, as the first of them. */
export function quickAmounts(packageGrams: number | null, lastGrams: number | null): QuickAmount[] {
  if (packageGrams === null && lastGrams === null) return []
  const amounts: QuickAmount[] = []
  const add = (grams: number, label: string) => {
    if (grams >= AMOUNT_LIMITS.food[0] && !amounts.some((a) => a.grams === grams)) amounts.push({ label, grams })
  }
  if (packageGrams !== null) {
    const half = Math.round(packageGrams / 2)
    add(half, t('Halva, {grams} g', { grams: decimal(half) }))
    add(packageGrams, t('Hela, {grams} g', { grams: decimal(packageGrams) }))
  }
  if (lastGrams !== null) add(lastGrams, t('Som sist, {grams} g', { grams: decimal(lastGrams) }))
  add(100, '100 g')
  return amounts
}

export function isTrainingDay(date: string, day: MealDay | undefined, workouts: { startedAt: number }[]): boolean {
  return day?.trainingDay ?? workouts.some((w) => dateKey(w.startedAt) === date)
}

/** The meal it most likely is right now. */
export function mealAt(time: number): Meal {
  const hour = new Date(time).getHours()
  if (hour >= 4 && hour < 10) return 'frukost'
  if (hour >= 10 && hour < 14) return 'lunch'
  if (hour >= 17 && hour < 21) return 'middag'
  return 'mellanmal'
}

/** How full a bar is, 0–100. */
export function progressPercent(value: number, target: number): number {
  if (target <= 0) return value > 0 ? 100 : 0
  return Math.min(100, Math.max(0, (value / target) * 100))
}
