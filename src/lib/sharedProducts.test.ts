import { FirebaseError } from 'firebase/app'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Food } from './foods.ts'

const updateDoc = vi.hoisted(() => vi.fn())
vi.mock('./firebase.ts', () => ({ db: {} }))
vi.mock('firebase/firestore', () => ({
  doc: (_db: unknown, ...path: string[]) => path.join('/'),
  getDoc: vi.fn(),
  setDoc: vi.fn(),
  updateDoc,
}))
const { foodFromShared, sharedData, updateSharedProduct } = await import('./sharedProducts.ts')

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

describe('updateSharedProduct', () => {
  const food: Food = {
    id: 'abc',
    name: 'Arla mellanmjölk',
    per100,
    source: 'custom',
    favourite: true,
    createdAt: 1,
    barcode: '7310865004703',
    packageGrams: 1000,
  }

  afterEach(() => {
    updateDoc.mockReset()
    vi.restoreAllMocks()
  })

  it('updates the product with the same barcode', () => {
    updateDoc.mockResolvedValue(undefined)
    updateSharedProduct('u1', food)
    expect(updateDoc).toHaveBeenCalledWith(
      'products/7310865004703',
      expect.objectContaining({ name: 'Arla mellanmjölk', per100, packageGrams: 1000, by: 'u1' }),
    )
  })

  it('does nothing for a food without a barcode', () => {
    updateSharedProduct('u1', { ...food, barcode: null })
    expect(updateDoc).not.toHaveBeenCalled()
  })

  it.each([
    ['permission-denied', 0],
    ['not-found', 0],
    ['internal', 1],
  ])('reports %s %i times', async (code, times) => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    updateDoc.mockRejectedValue(new FirebaseError(code, code))
    updateSharedProduct('u1', food)
    await new Promise((resolve) => setTimeout(resolve))
    expect(log).toHaveBeenCalledTimes(times)
  })
})
