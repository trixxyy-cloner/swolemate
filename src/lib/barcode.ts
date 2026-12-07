import type { Nutrients } from './foods.ts'
import { isRecord } from './templates.ts'

/** What Open Food Facts knows; volunteers fill it in, so any value may be missing. */
export type Product = {
  name: string
  per100: { [K in keyof Nutrients]: number | null }
  packageGrams: number | null
}

/** The digits if they are a real EAN-13, EAN-8 or UPC-A code, else null. */
export function readBarcode(text: string): string | null {
  const digits = text.replace(/\s/g, '')
  if (!/^(\d{8}|\d{12}|\d{13})$/.test(digits)) return null
  // A UPC is an EAN-13 without its leading zero; one form means one saved food.
  const code = digits.length === 12 ? `0${digits}` : digits
  // Weights 3, 1, 3, … counted from the right, the check digit itself weighing 1.
  const total = [...code].reverse().reduce((acc, digit, i) => acc + Number(digit) * (i % 2 === 0 ? 1 : 3), 0)
  return total % 10 === 0 ? code : null
}

/** Codes starting with 2 belong to the shop (loose weight, deli) and mean different things in different shops. */
export function isStoreCode(code: string): boolean {
  return code.startsWith('2')
}

function numberIn(value: unknown, max: number): number | null {
  const n = typeof value === 'string' && value.trim() !== '' ? Number(value) : value
  if (typeof n !== 'number' || !Number.isFinite(n) || n < 0 || n > max) return null
  return Math.round(n * 10) / 10
}

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

export function parseProduct(data: unknown): Product | null {
  if (!isRecord(data) || !isRecord(data.product)) return null
  const { product } = data
  const n = isRecord(product.nutriments) ? product.nutriments : {}

  const name = text(product.product_name_sv) || text(product.product_name)
  const brand = text(product.brands).split(',')[0]!.trim()
  const named = name.toLocaleLowerCase('sv').includes(brand.toLocaleLowerCase('sv'))

  const kj = numberIn(n.energy_100g, 3766)
  return {
    name: named ? name : [name, brand].filter(Boolean).join(', '),
    per100: {
      kcal: numberIn(n['energy-kcal_100g'], 900) ?? (kj === null ? null : Math.round(kj / 4.184)),
      protein: numberIn(n.proteins_100g, 100),
      carbs: numberIn(n.carbohydrates_100g, 100),
      fat: numberIn(n.fat_100g, 100),
    },
    packageGrams: numberIn(product.product_quantity, 5000) || null,
  }
}

const FIELDS = 'product_name,product_name_sv,brands,product_quantity,nutriments'
const TIMEOUT_MS = 10_000

/** Null when the product is unknown; throws without a connection. */
export async function lookupProduct(code: string, signal: AbortSignal): Promise<Product | null> {
  const controller = new AbortController()
  const abort = () => controller.abort()
  const timer = setTimeout(abort, TIMEOUT_MS)
  signal.addEventListener('abort', abort)
  try {
    const response = await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=${FIELDS}`, {
      signal: controller.signal,
      // They ask apps to say who they are, and browsers do not let a page change User-Agent.
      headers: { 'X-User-Agent': 'Swolemate/1.0' },
    })
    if (response.status === 404) return null
    if (!response.ok) throw new Error(`Open Food Facts answered ${response.status}`)
    return parseProduct(await response.json())
  } finally {
    clearTimeout(timer)
    signal.removeEventListener('abort', abort)
  }
}
