import { readBarcode, type Product } from './barcode.ts'
import { locale, t, type Language } from './i18n.ts'
import { parseGoalInput } from './profile.ts'
import { isRecord } from './templates.ts'

export type Nutrients = { kcal: number; protein: number; carbs: number; fat: number }

/** slv: from Livsmedelsverket's database. off: scanned, from Open Food Facts. custom: typed in by the person. */
export type FoodSource = 'slv' | 'off' | 'custom'

export type Food = {
  id: string
  name: string
  per100: Nutrients
  source: FoodSource
  favourite: boolean
  createdAt: number
  barcode: string | null
  /** The whole package, for logging all of it with one tap. */
  packageGrams: number | null
}

export type FoodDatabase = { version: string; foods: Food[] }

const NUTRIENT_KEYS = ['kcal', 'protein', 'carbs', 'fat'] as const

export function scale(n: Nutrients, factor: number): Nutrients {
  return { kcal: n.kcal * factor, protein: n.protein * factor, carbs: n.carbs * factor, fat: n.fat * factor }
}

export function sum(list: Nutrients[]): Nutrients {
  const total: Nutrients = { kcal: 0, protein: 0, carbs: 0, fat: 0 }
  for (const n of list) for (const key of NUTRIENT_KEYS) total[key] += n[key]
  return total
}

export function parseNutrients(data: unknown): Nutrients | null {
  if (!isRecord(data)) return null
  const result: Nutrients = { kcal: 0, protein: 0, carbs: 0, fat: 0 }
  for (const key of NUTRIENT_KEYS) {
    const value = data[key]
    if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) return null
    result[key] = value
  }
  return result
}

export function parseFood(id: string, data: unknown): Food | null {
  if (!isRecord(data)) return null
  const name = typeof data.name === 'string' ? data.name.trim() : ''
  const per100 = parseNutrients(data.per100)
  if (name === '' || per100 === null) return null
  return {
    id,
    name,
    per100,
    source: data.source === 'slv' || data.source === 'off' ? data.source : 'custom',
    favourite: data.favourite === true,
    createdAt: typeof data.createdAt === 'number' ? data.createdAt : 0,
    barcode: typeof data.barcode === 'string' ? readBarcode(data.barcode) : null,
    packageGrams: typeof data.packageGrams === 'number' && data.packageGrams > 0 ? data.packageGrams : null,
  }
}

/** A scanned product as a food, or null when something is missing and the person has to fill it in. */
export function foodFromProduct(code: string, product: Product, now: number): Food | null {
  const per100 = parseNutrients(product.per100)
  if (product.name === '' || per100 === null) return null
  return {
    // Made from the code, so the same product scanned on two phones is one food.
    id: `off-${code}`,
    name: product.name,
    per100,
    source: 'off',
    favourite: false,
    createdAt: now,
    barcode: code,
    packageGrams: product.packageGrams,
  }
}

/** Reads public/data/livsmedel.json, whose rows are [number, name, kcal, protein, carbs, fat, English name] to keep it small. */
export function parseFoodDatabase(data: unknown, language: Language): FoodDatabase {
  if (!isRecord(data) || typeof data.version !== 'string' || !Array.isArray(data.foods)) {
    throw new Error('Not a food database')
  }
  const foods = data.foods.flatMap((row: unknown) => {
    if (!Array.isArray(row)) return []
    const [number, swedish, kcal, protein, carbs, fat, english] = row as unknown[]
    const name = language === 'en' && english ? english : swedish
    const food = parseFood(`slv-${String(number)}`, { name, per100: { kcal, protein, carbs, fat }, source: 'slv' })
    return food ? [food] : []
  })
  return { version: data.version, foods }
}

/** Accents on e are easily left out when typing; å, ä and ö are letters of their own and stay. */
function fold(text: string): string {
  return text.toLocaleLowerCase('sv').replace(/[éèê]/g, 'e')
}

/** Named items where every typed word occurs; the closest names first. */
export function searchFoods<T extends { name: string }>(list: T[], query: string): T[] {
  const needle = fold(query).trim()
  if (needle === '') return []
  const words = needle.split(/\s+/)
  const rank = (name: string) => {
    if (name === needle) return 0
    return name.startsWith(needle) ? 1 : 2
  }
  return list
    .map((item) => ({ item, name: fold(item.name) }))
    .filter(({ name }) => words.every((word) => name.includes(word)))
    .sort((a, b) => rank(a.name) - rank(b.name) || a.name.length - b.name.length || a.name.localeCompare(b.name, 'sv'))
    .map(({ item }) => item)
}

/** `grams` is how much the typed values are for: 100, or a portion such as 30 when the package only lists that. */
export type FoodFormValues = {
  name: string
  grams: string
  kcal: string
  protein: string
  carbs: string
  fat: string
  /** May be left empty. */
  packageGrams: string
}
export type FoodFormResult = { ok: true; name: string; per100: Nutrients; packageGrams: number | null } | { ok: false; error: string }

// Pure fat is 900 kcal per 100 g, so anything above is most likely kJ.
const KCAL_PER_100 = [0, 900] as const
const GRAMS_PER_100 = [0, 100] as const
const PORTION_GRAMS = [1, 1000] as const
const PACKAGE_GRAMS = [1, 5000] as const

export function readFoodForm(form: FoodFormValues, proteinOnly: boolean): FoodFormResult {
  const name = form.name.trim()
  if (name === '') return { ok: false, error: t('Skriv ett namn.') }

  const grams = parseGoalInput(form.grams, PORTION_GRAMS)
  if (grams === null) return { ok: false, error: t('Skriv hur många gram värdena gäller, mellan 1 och 1000.') }
  const factor = 100 / grams

  // The limits are per 100 g, so a portion's value may go as high as its share of them.
  const read = (text: string, limits: readonly [number, number], required: boolean) => {
    if (!required && text.trim() === '') return 0
    const value = parseGoalInput(text, [limits[0], limits[1] / factor])
    return value === null ? null : Math.round(value * factor * 10) / 10
  }
  const kcal = read(form.kcal, KCAL_PER_100, !proteinOnly)
  const protein = read(form.protein, GRAMS_PER_100, true)
  const carbs = read(form.carbs, GRAMS_PER_100, false)
  const fat = read(form.fat, GRAMS_PER_100, false)

  if (kcal === null) return { ok: false, error: t('Kalorier ska vara mellan 0 och 900 kcal per 100 g. Ta inte kJ-värdet.') }
  if (protein === null || carbs === null || fat === null) {
    return { ok: false, error: t('Protein, kolhydrater och fett ska vara mellan 0 och 100 g.') }
  }
  if (protein + carbs + fat > 101) return { ok: false, error: t('Protein, kolhydrater och fett blir mer än 100 g tillsammans.') }

  const packageGrams = form.packageGrams.trim() === '' ? null : parseGoalInput(form.packageGrams, PACKAGE_GRAMS)
  if (packageGrams === null && form.packageGrams.trim() !== '') {
    return { ok: false, error: t('Förpackningens vikt ska vara mellan 1 och 5000 g. Lämna tomt om du inte vet.') }
  }
  return { ok: true, name, per100: { kcal, protein, carbs, fat }, packageGrams }
}

/** "1 840" */
export function formatWhole(n: number): string {
  return Math.round(n).toLocaleString(locale())
}
