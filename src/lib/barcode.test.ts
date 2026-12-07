import { describe, expect, it } from 'vitest'
import { isStoreCode, parseProduct, readBarcode } from './barcode.ts'

describe('readBarcode', () => {
  it('accepts EAN-13 and EAN-8 with a correct check digit, spaces or not', () => {
    expect(readBarcode('7310865004703')).toBe('7310865004703')
    expect(readBarcode(' 7310865 004703 ')).toBe('7310865004703')
    expect(readBarcode('96385074')).toBe('96385074')
  })

  it('turns a 12-digit UPC into the same code with 13 digits', () => {
    expect(readBarcode('036000291452')).toBe('0036000291452')
  })

  it('rejects misread digits, odd lengths and text', () => {
    expect(readBarcode('7310865004704')).toBeNull()
    expect(readBarcode('12345')).toBeNull()
    expect(readBarcode('abc')).toBeNull()
    expect(readBarcode('')).toBeNull()
  })
})

describe('isStoreCode', () => {
  it("knows the shop's own codes, which hold a weight or a price", () => {
    expect(isStoreCode('2012345001230')).toBe(true)
    expect(isStoreCode('7310865004703')).toBe(false)
    expect(isStoreCode('20123451')).toBe(true)
  })
})

describe('parseProduct', () => {
  const nutriments = { 'energy-kcal_100g': 66, proteins_100g: 11, carbohydrates_100g: 4, fat_100g: 0.2 }
  const product = {
    product_name: 'Vanilla quark',
    product_name_sv: 'Kvarg vanilj',
    brands: 'Arla, Arla Foods',
    product_quantity: 500,
    nutriments,
  }
  const parse = (patch: object) => parseProduct({ status: 1, product: { ...product, ...patch } })

  it('reads a complete product, Swedish name first, with its brand', () => {
    expect(parse({})).toEqual({
      name: 'Kvarg vanilj, Arla',
      per100: { kcal: 66, protein: 11, carbs: 4, fat: 0.2 },
      packageGrams: 500,
    })
  })

  it('does not repeat a brand that is already in the name', () => {
    expect(parse({ product_name_sv: 'Arla Kvarg' })?.name).toBe('Arla Kvarg')
  })

  it('works out kcal from kJ when only that is given', () => {
    expect(parse({ nutriments: { ...nutriments, 'energy-kcal_100g': undefined, energy_100g: 418.4 } })?.per100.kcal).toBe(100)
  })

  it('leaves missing and impossible values empty instead of 0', () => {
    expect(parse({ nutriments: { proteins_100g: 400, fat_100g: 1 } })?.per100).toEqual({
      kcal: null,
      protein: null,
      carbs: null,
      fat: 1,
    })
    expect(parse({ nutriments: undefined })?.per100.kcal).toBeNull()
  })

  it('reads numbers stored as text, and ignores a missing package size', () => {
    expect(parse({ nutriments: { ...nutriments, fat_100g: '0.2' }, product_quantity: '500' })).toEqual(parse({}))
    expect(parse({ product_quantity: undefined })?.packageGrams).toBeNull()
    expect(parse({ product_quantity: 0 })?.packageGrams).toBeNull()
  })

  it('gives null when the product is unknown', () => {
    expect(parseProduct({ status: 0 })).toBeNull()
    expect(parseProduct(null)).toBeNull()
  })
})
