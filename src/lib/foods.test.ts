import { describe, expect, it } from 'vitest'
import { foodFromProduct, parseFood, parseFoodDatabase, readFoodForm, scale, searchFoods, sum, type Food } from './foods.ts'

const per100 = { kcal: 100, protein: 10, carbs: 5, fat: 2 }
const food = (id: string, name: string): Food => ({ id, name, per100, source: 'slv', favourite: false, createdAt: 0, barcode: null, packageGrams: null })

describe('scale and sum', () => {
  it('scales nutrients by a factor', () => {
    expect(scale(per100, 2.5)).toEqual({ kcal: 250, protein: 25, carbs: 12.5, fat: 5 })
  })

  it('sums a list, and an empty list is zero', () => {
    expect(sum([per100, per100])).toEqual({ kcal: 200, protein: 20, carbs: 10, fat: 4 })
    expect(sum([])).toEqual({ kcal: 0, protein: 0, carbs: 0, fat: 0 })
  })
})

describe('searchFoods', () => {
  const list = [
    food('1', 'Bananchips'),
    food('2', 'Kaka m. banan'),
    food('3', 'Banan'),
    food('4', 'Kyckling bröstfilé rå'),
    food('5', 'Pannkaka'),
  ]
  const names = (query: string) => searchFoods(list, query).map((f) => f.name)

  it('puts the exact name first, then names starting with it, then the rest', () => {
    expect(names('banan')).toEqual(['Banan', 'Bananchips', 'Kaka m. banan'])
  })

  it('needs every word, in any order, and forgives accents on e', () => {
    expect(names('filé kyckling')).toEqual(['Kyckling bröstfilé rå'])
    expect(names('KYCKLING file')).toEqual(['Kyckling bröstfilé rå'])
    expect(names('kyckling banan')).toEqual([])
  })

  it('keeps å, ä and ö as letters of their own', () => {
    expect(names('brostfilé')).toEqual([])
  })

  it('finds nothing for an empty query', () => {
    expect(names('  ')).toEqual([])
  })
})

describe('parseFood', () => {
  it('reads a stored food', () => {
    const data = { name: ' Kvarg ', per100, source: 'custom', favourite: true, createdAt: 5, barcode: null, packageGrams: null }
    expect(parseFood('a', data)).toEqual({ id: 'a', name: 'Kvarg', per100, source: 'custom', favourite: true, createdAt: 5, barcode: null, packageGrams: null })
  })

  it('rejects a food without a name or with broken nutrients', () => {
    expect(parseFood('a', { name: '', per100 })).toBeNull()
    expect(parseFood('a', { name: 'X', per100: { ...per100, kcal: 'many' } })).toBeNull()
    expect(parseFood('a', { name: 'X', per100: { ...per100, fat: -1 } })).toBeNull()
    expect(parseFood('a', null)).toBeNull()
  })
})

describe('foodFromProduct', () => {
  const product = { name: 'Kvarg', per100, packageGrams: 500 }

  it('makes a food that is stored and read back unchanged', () => {
    const food = foodFromProduct('7310865004703', product, 9)
    expect(food).toMatchObject({ id: 'off-7310865004703', source: 'off', barcode: '7310865004703', packageGrams: 500 })
    expect(parseFood(food!.id, food)).toEqual(food)
  })

  it('refuses a product without a name or with a missing value', () => {
    expect(foodFromProduct('7310865004703', { ...product, name: '' }, 9)).toBeNull()
    expect(foodFromProduct('7310865004703', { ...product, per100: { ...per100, carbs: null } }, 9)).toBeNull()
  })

  it('still reads foods saved before barcodes existed', () => {
    expect(parseFood('a', { name: 'Kvarg', per100 })).toMatchObject({ barcode: null, packageGrams: null })
  })
})

describe('parseFoodDatabase', () => {
  it('turns rows into foods and skips broken ones', () => {
    const db = parseFoodDatabase({ version: '2026-06-29', foods: [[7, 'Banan', 94, 1.1, 20.4, 0.3], ['x'], null] }, 'sv')
    expect(db.version).toBe('2026-06-29')
    expect(db.foods).toEqual([
      { id: 'slv-7', name: 'Banan', per100: { kcal: 94, protein: 1.1, carbs: 20.4, fat: 0.3 }, source: 'slv', favourite: false, createdAt: 0, barcode: null, packageGrams: null },
    ])
  })

  it('throws when the file is something else, so the screen can offer a retry', () => {
    expect(() => parseFoodDatabase('<html>', 'sv')).toThrow()
  })
})

describe('readFoodForm', () => {
  const form = { name: 'Kvarg', grams: '100', kcal: '68', protein: '11,5', carbs: '', fat: '0.2', packageGrams: '' }

  it('reads numbers with comma or dot, and empty macros as 0', () => {
    expect(readFoodForm(form, false)).toEqual({
      ok: true,
      name: 'Kvarg',
      per100: { kcal: 68, protein: 11.5, carbs: 0, fat: 0.2 },
      packageGrams: null,
    })
  })

  it('needs kcal, except when only protein is counted', () => {
    expect(readFoodForm({ ...form, kcal: '' }, false).ok).toBe(false)
    expect(readFoodForm({ ...form, kcal: '' }, true).ok).toBe(true)
  })

  it('needs a name and protein', () => {
    expect(readFoodForm({ ...form, name: ' ' }, false).ok).toBe(false)
    expect(readFoodForm({ ...form, protein: '' }, true).ok).toBe(false)
  })

  it('refuses impossible values, such as kJ typed as kcal or more than 100 g of macros', () => {
    expect(readFoodForm({ ...form, kcal: '1500' }, false).ok).toBe(false)
    expect(readFoodForm({ ...form, protein: '60', carbs: '60' }, false).ok).toBe(false)
  })

  it('turns values for a portion into values per 100 g', () => {
    const portion = { ...form, grams: '30', kcal: '120', protein: '7,5', carbs: '15', fat: '3' }
    expect(readFoodForm(portion, false)).toEqual({
      ok: true,
      name: 'Kvarg',
      per100: { kcal: 400, protein: 25, carbs: 50, fat: 10 },
      packageGrams: null,
    })
  })

  it('checks the limits after turning a portion into 100 g', () => {
    // 300 kcal in 30 g is 1000 kcal per 100 g: more than pure fat, so most likely kJ.
    expect(readFoodForm({ ...form, grams: '30', kcal: '300' }, false).ok).toBe(false)
    // 250 kcal in 250 g is only 100 kcal per 100 g.
    expect(readFoodForm({ ...form, grams: '250', kcal: '250' }, false).ok).toBe(true)
  })

  it('reads the package size, which may be left out but not be impossible', () => {
    expect(readFoodForm({ ...form, packageGrams: '500' }, false)).toMatchObject({ ok: true, packageGrams: 500 })
    expect(readFoodForm({ ...form, packageGrams: ' ' }, false)).toMatchObject({ ok: true, packageGrams: null })
    expect(readFoodForm({ ...form, packageGrams: '0' }, false).ok).toBe(false)
    expect(readFoodForm({ ...form, packageGrams: '5001' }, false).ok).toBe(false)
    expect(readFoodForm({ ...form, packageGrams: 'en burk' }, false).ok).toBe(false)
  })

  it('needs a portion size between 1 and 1000 g', () => {
    expect(readFoodForm({ ...form, grams: '' }, false).ok).toBe(false)
    expect(readFoodForm({ ...form, grams: '0' }, false).ok).toBe(false)
    expect(readFoodForm({ ...form, grams: '1001' }, false).ok).toBe(false)
  })
})
