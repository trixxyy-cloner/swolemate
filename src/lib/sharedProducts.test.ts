import { describe, expect, it, vi } from 'vitest'
import type { Food } from './foods.ts'

// The lookup talks to Firestore; these tests only cover turning data into a food and back.
vi.mock('./firebase.ts', () => ({ db: {} }))
const { foodFromShared, sharedData } = await import('./sharedProducts.ts')

const per100 = { kcal: 47, protein: 3.6, carbs: 4.7, fat: 1.5 }

describe('foodFromShared', () => {
  it('makes the same food a scan would, so it is saved once per barcode', () => {
    const data = { name: 'Arla mellanmjölk', per100, packageGrams: 1000, by: 'someone', updatedAt: 5 }
    expect(foodFromShared('7310865004703', data, 123)).toEqual({
      id: 'off-7310865004703',
      name: 'Arla mellanmjölk',
      per100,
      source: 'off',
      favourite: false,
      createdAt: 123,
      barcode: '7310865004703',
      packageGrams: 1000,
    })
  })

  it('ignores a product without a name or with broken values', () => {
    expect(foodFromShared('7310865004703', { name: '', per100 }, 0)).toBeNull()
    expect(foodFromShared('7310865004703', { name: 'Mjölk', per100: { kcal: -1 } }, 0)).toBeNull()
    expect(foodFromShared('7310865004703', null, 0)).toBeNull()
  })
})

describe('sharedData', () => {
  it('shares the product but not whether it is a favourite', () => {
    const food: Food = {
      id: 'abc',
      name: 'Arla mellanmjölk',
      per100,
      source: 'off',
      favourite: true,
      createdAt: 1,
      barcode: '7310865004703',
      packageGrams: null,
    }
    expect(sharedData('u1', food, 9)).toEqual({ name: 'Arla mellanmjölk', per100, packageGrams: null, by: 'u1', updatedAt: 9 })
  })
})
