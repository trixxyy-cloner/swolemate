import { describe, expect, it } from 'vitest'
import type { Food } from './foods.ts'
import { addIngredient, newRecipe, parseRecipe, recipePerPortion } from './recipes.ts'

const rice: Food = { id: 'rice', name: 'Ris', per100: { kcal: 350, protein: 7, carbs: 78, fat: 1 }, source: 'slv', favourite: false, createdAt: 0, barcode: null, packageGrams: null }
const chicken: Food = { id: 'chicken', name: 'Kyckling', per100: { kcal: 110, protein: 23, carbs: 0, fat: 2 }, source: 'custom', favourite: false, createdAt: 0, barcode: null, packageGrams: null }

describe('recipePerPortion', () => {
  const recipe = { ...addIngredient(addIngredient(newRecipe('r', 0), rice, 200), chicken, 400), portions: 2 }

  it('splits the total over the portions', () => {
    expect(recipePerPortion(recipe, [])).toEqual({ kcal: 570, protein: 53, carbs: 78, fat: 5 })
  })

  it('uses the current values of an own food that was edited', () => {
    const edited = { ...chicken, per100: { ...chicken.per100, kcal: 210 } }
    expect(recipePerPortion(recipe, [edited]).kcal).toBe(770)
  })
})

describe('parseRecipe', () => {
  it('reads back what was stored and drops broken ingredients', () => {
    const { id, ...data } = addIngredient(newRecipe('r', 3), rice, 200)
    expect(parseRecipe(id, { ...data, ingredients: [...data.ingredients, { grams: 5 }, null] })).toEqual({ id, ...data })
  })

  it('falls back on 1 portion and a stand-in name', () => {
    expect(parseRecipe('r', { portions: 0 })).toEqual({ id: 'r', name: 'Namnlöst recept', portions: 1, ingredients: [], createdAt: 0 })
    expect(parseRecipe('r', undefined)).toBeNull()
  })
})
