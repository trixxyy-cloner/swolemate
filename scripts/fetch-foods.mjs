// Downloads Livsmedelsverket's open food database (CC BY 4.0) and keeps only what the app shows.
// Run by hand when they publish a new version: npm run fetch-foods
import { writeFile } from 'node:fs/promises'

const API = 'https://dataportal.livsmedelsverket.se/livsmedel/api/v1/livsmedel'
const OUT = new URL('../public/data/livsmedel.json', import.meta.url)
// A few at a time: quick enough without hammering a public service.
const PARALLEL = 6

async function getJson(url, attempts = 4) {
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(url)
      if (!response.ok) throw new Error(`${response.status} for ${url}`)
      return await response.json()
    } catch (error) {
      if (attempt === attempts) throw error
      await new Promise((resolve) => setTimeout(resolve, attempt * 1000))
    }
  }
}

/** sprak: 1 = Swedish, 2 = English. */
async function listFoods(sprak) {
  const foods = []
  for (;;) {
    const page = await getJson(`${API}?offset=${foods.length}&limit=500&sprak=${sprak}`)
    foods.push(...page.livsmedel)
    if (page.livsmedel.length === 0 || foods.length >= page._meta.totalRecords) return foods
  }
}

function nutrient(values, code, unit) {
  const value = values.find((v) => v.euroFIRkod === code && v.enhet === unit)?.varde
  return typeof value === 'number' ? Math.round(value * 10) / 10 : null
}

const list = await listFoods(1)
const englishNames = new Map((await listFoods(2)).map((food) => [food.nummer, food.namn?.trim()]))
const rows = []
const skipped = []
const queue = [...list]

async function work() {
  for (let food = queue.shift(); food; food = queue.shift()) {
    const values = await getJson(`${API}/${food.nummer}/naringsvarden?sprak=1`)
    const row = [
      nutrient(values, 'ENERC', 'kcal'),
      nutrient(values, 'PROT', 'g'),
      nutrient(values, 'CHO', 'g'),
      nutrient(values, 'FAT', 'g'),
    ]
    // A missing value is unknown, not zero, so such a food would log wrong numbers.
    if (row.includes(null)) skipped.push(food.namn)
    else rows.push([food.nummer, food.namn.trim(), ...row, englishNames.get(food.nummer) ?? ''])
  }
}
await Promise.all(Array.from({ length: PARALLEL }, work))

rows.sort((a, b) => a[0] - b[0])
const version = list.map((food) => food.version.slice(0, 10)).sort().at(-1)
await writeFile(OUT, JSON.stringify({ version, foods: rows }) + '\n')
console.log(`${rows.length} foods, version ${version}. Skipped ${skipped.length}: ${skipped.join(', ')}`)
