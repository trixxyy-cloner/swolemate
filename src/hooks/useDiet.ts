import { useMemo } from 'react'
import { parseFood, type Food } from '../lib/foods.ts'
import { parseMealDay, type MealDay } from '../lib/meals.ts'
import { parseRecipe, type Recipe } from '../lib/recipes.ts'
import { useCollection } from './useCollection.ts'

export type Diet = {
  /** Own foods and favourites, favourites first, then by name. */
  foods: Food[]
  recipes: Recipe[]
  days: MealDay[]
  loading: boolean
}

export function useFoods(uid: string): { foods: Food[]; loading: boolean } {
  const { items, loading } = useCollection(uid, 'foods', parseFood)
  return useMemo(() => {
    const foods = [...items].sort((a, b) => Number(b.favourite) - Number(a.favourite) || a.name.localeCompare(b.name, 'sv'))
    return { foods, loading }
  }, [items, loading])
}

export function useDiet(uid: string): Diet {
  const foods = useFoods(uid)
  const recipes = useCollection(uid, 'recipes', parseRecipe)
  const days = useCollection(uid, 'meals', parseMealDay)

  return useMemo(
    () => ({
      foods: foods.foods,
      recipes: [...recipes.items].sort((a, b) => a.name.localeCompare(b.name, 'sv')),
      days: days.items,
      loading: foods.loading || recipes.loading || days.loading,
    }),
    [foods, recipes, days],
  )
}
