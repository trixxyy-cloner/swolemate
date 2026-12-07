import { parseNutrients, scale, sum, type Food, type Nutrients } from './foods.ts'
import { t } from './i18n.ts'
import { intIn, isRecord } from './templates.ts'

/** Name and nutrients are kept with the ingredient, so the recipe works even if the food is deleted. */
export type Ingredient = { foodId: string; name: string; per100: Nutrients; grams: number }

export type Recipe = { id: string; name: string; portions: number; ingredients: Ingredient[]; createdAt: number }

export const RECIPE_PORTIONS = [1, 50] as const

export function newRecipe(id: string, now: number): Recipe {
  return { id, name: t('Nytt recept'), portions: 1, ingredients: [], createdAt: now }
}

export function addIngredient(recipe: Recipe, food: Food, grams: number): Recipe {
  const ingredient: Ingredient = { foodId: food.id, name: food.name, per100: food.per100, grams }
  return { ...recipe, ingredients: [...recipe.ingredients, ingredient] }
}

/** Own foods may have been corrected since they were added, so their current values win. */
export function recipePerPortion(recipe: Recipe, ownFoods: Food[]): Nutrients {
  const total = sum(
    recipe.ingredients.map((i) => scale(ownFoods.find((f) => f.id === i.foodId)?.per100 ?? i.per100, i.grams / 100)),
  )
  return scale(total, 1 / recipe.portions)
}

function parseIngredient(data: unknown): Ingredient | null {
  if (!isRecord(data)) return null
  const per100 = parseNutrients(data.per100)
  const { foodId, name, grams } = data
  if (per100 === null || typeof foodId !== 'string' || typeof name !== 'string') return null
  if (typeof grams !== 'number' || !(grams > 0)) return null
  return { foodId, name, per100, grams }
}

export function parseRecipe(id: string, data: unknown): Recipe | null {
  if (!isRecord(data)) return null
  const name = typeof data.name === 'string' ? data.name.trim() : ''
  const ingredients = Array.isArray(data.ingredients) ? data.ingredients.map(parseIngredient) : []
  return {
    id,
    name: name || t('Namnlöst recept'),
    portions: intIn(data.portions, RECIPE_PORTIONS, 1),
    ingredients: ingredients.filter((i) => i !== null),
    createdAt: typeof data.createdAt === 'number' ? data.createdAt : 0,
  }
}
