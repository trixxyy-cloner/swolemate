import { useState } from 'react'
import { useBack } from '../../hooks/useBack.ts'
import { useCollection } from '../../hooks/useCollection.ts'
import { useDiet } from '../../hooks/useDiet.ts'
import { useNow } from '../../hooks/useNow.ts'
import { useScreenScroll } from '../../hooks/useScreenScroll.ts'
import { addDays, dateKey } from '../../lib/dates.ts'
import { deleteEntry, saveEntries, saveFavourite, saveFood, saveTrainingDay } from '../../lib/dietStore.ts'
import type { Food } from '../../lib/foods.ts'
import { t } from '../../lib/i18n.ts'
import {
  DEFAULT_AMOUNT,
  copyEntries,
  foodItem,
  isTrainingDay,
  mealAt,
  recentItems,
  recipeItem,
  type LogItem,
  type Meal,
  type MealEntry,
} from '../../lib/meals.ts'
import type { Profile } from '../../lib/profile.ts'
import { newRecipe, type Recipe } from '../../lib/recipes.ts'
import { newId } from '../../lib/store.ts'
import { parseWorkout } from '../../lib/workout.ts'
import { Loader } from '../Loader.tsx'
import { DietHome } from './DietHome.tsx'
import { FoodForm } from './FoodForm.tsx'
import { FoodPicker } from './FoodPicker.tsx'
import { LogSheet } from './LogSheet.tsx'
import { MyFoods } from './MyFoods.tsx'
import { RecipeEditor } from './RecipeEditor.tsx'
import { ScanScreen } from './ScanScreen.tsx'

type View = { kind: 'home' } | { kind: 'recipe'; recipe: Recipe } | { kind: 'foods' }

/** What the amount sheet is open for. */
type Logging = {
  item: LogItem
  food: Food | null
  amount: number
  meal: Meal
  /** Fixed when the sheet opens, so a change saved just after midnight stays on its own day. */
  date: string
  /** Set when something already logged is changed. */
  entry: MealEntry | null
}

export function DietTab({ uid, profile }: { uid: string; profile: Profile }) {
  const diet = useDiet(uid)
  const workouts = useCollection(uid, 'workouts', parseWorkout)
  const now = useNow(60_000)
  const today = dateKey(now)
  const [view, setView] = useState<View>({ kind: 'home' })
  // Null follows today, also past midnight.
  const [chosenDate, setChosenDate] = useState<string | null>(null)
  const [pickingFor, setPickingFor] = useState<Meal | null>(null)
  const [scanningFor, setScanningFor] = useState<Meal | null>(null)
  const [logging, setLogging] = useState<Logging | null>(null)
  /** An own food being corrected from the amount sheet, which waits behind it. */
  const [editingFood, setEditingFood] = useState<Food | null>(null)

  const home = () => setView({ kind: 'home' })
  useBack(home, view.kind !== 'home')
  useBack(() => setEditingFood(null), editingFood !== null)
  useScreenScroll(view.kind)

  const { proteinOnly } = profile
  const date = chosenDate ?? today
  const day = diet.days.find((d) => d.date === date)
  const trainingDay = isTrainingDay(date, day, workouts.items)

  if (diet.loading || workouts.loading) return <Loader />

  const findFood = (id: string) => diet.foods.find((f) => f.id === id) ?? null

  function addAgain(entry: MealEntry) {
    // Own foods and recipes may have been corrected since; what was logged is the fallback.
    const food = findFood(entry.refId)
    const recipe = diet.recipes.find((r) => r.id === entry.refId && r.ingredients.length > 0)
    const item = food ? foodItem(food) : recipe ? recipeItem(recipe, diet.foods) : entry
    setLogging({ item, food, amount: entry.amount, meal: mealAt(Date.now()), date, entry: null })
  }

  function lastAmountOf(item: LogItem) {
    return recentItems(diet.days, Infinity).find((e) => e.refId === item.refId)?.amount ?? null
  }

  function logNew(item: LogItem, food: Food | null, meal: Meal) {
    setLogging({ item, food, amount: lastAmountOf(item) ?? DEFAULT_AMOUNT[item.kind], meal, date, entry: null })
  }

  function log({ item, food, entry, date: logDate }: Logging, amount: number, meal: Meal) {
    // A scanned product is kept once it is eaten, so next time it is found without a connection.
    if (food?.source === 'off' && !findFood(food.id)) saveFood(uid, food)
    saveEntries(uid, logDate, [
      {
        id: entry?.id ?? newId(uid, 'meals'),
        kind: item.kind,
        refId: item.refId,
        name: item.name,
        per: item.per,
        meal,
        amount,
        createdAt: entry?.createdAt ?? Date.now(),
      },
    ])
    setLogging(null)
    setPickingFor(null)
  }

  function copyDayBefore(meal: Meal | null) {
    const source = diet.days.find((d) => d.date === addDays(date, -1))
    if (source) saveEntries(uid, date, copyEntries(source, meal, Date.now()))
  }

  function favouriteOf(food: Food | null) {
    if (!food) return null
    // The stored copy knows the current state; a database food that is no favourite has none.
    const current = findFood(food.id) ?? { ...food, favourite: false }
    return { on: current.favourite, toggle: () => saveFavourite(uid, current, !current.favourite) }
  }

  if (view.kind === 'recipe') {
    return <RecipeEditor uid={uid} initial={view.recipe} foods={diet.foods} proteinOnly={proteinOnly} onBack={home} />
  }

  if (view.kind === 'foods') {
    return <MyFoods uid={uid} foods={diet.foods} proteinOnly={proteinOnly} backLabel={t('Kost')} onBack={home} />
  }

  const changing = logging?.entry
  // Only a food stored as one's own can be changed; the database and unsaved scans cannot.
  const ownFood = logging?.food ? findFood(logging.food.id) : null
  const editable = ownFood && ownFood.source !== 'slv' ? ownFood : null

  return (
    <>
      <DietHome
        uid={uid}
        diet={diet}
        profile={profile}
        date={date}
        today={today}
        trainingDay={trainingDay}
        onDateChange={(next) => setChosenDate(next === today ? null : next)}
        onToggleTrainingDay={() => saveTrainingDay(uid, date, !trainingDay)}
        onAdd={(meal) => setPickingFor(meal ?? mealAt(Date.now()))}
        onScan={() => setScanningFor(mealAt(Date.now()))}
        onAddAgain={addAgain}
        onEditEntry={(entry) =>
          setLogging({ item: entry, food: findFood(entry.refId), amount: entry.amount, meal: entry.meal, date, entry })
        }
        onCopyDayBefore={copyDayBefore}
        onOpenRecipe={(recipe) => setView({ kind: 'recipe', recipe })}
        onNewRecipe={() => setView({ kind: 'recipe', recipe: newRecipe(newId(uid, 'recipes'), Date.now()) })}
        onOpenFoods={() => setView({ kind: 'foods' })}
      />

      {pickingFor && (
        <FoodPicker
          uid={uid}
          title={t('Lägg till mat')}
          foods={diet.foods}
          recipes={diet.recipes}
          proteinOnly={proteinOnly}
          onClose={() => setPickingFor(null)}
          onPick={({ item, food }) => logNew(item, food, pickingFor)}
          onScan={() => {
            setScanningFor(pickingFor)
            setPickingFor(null)
          }}
        />
      )}

      {scanningFor && (
        <ScanScreen
          uid={uid}
          foods={diet.foods}
          proteinOnly={proteinOnly}
          onClose={() => setScanningFor(null)}
          onFound={(food) => {
            logNew(foodItem(food), food, scanningFor)
            setScanningFor(null)
          }}
        />
      )}

      {logging && editingFood && (
        <div className="animate-screen fixed inset-0 z-30 overflow-y-auto bg-bg">
          <div className="mx-auto flex max-w-md flex-col gap-3 px-5 pt-[calc(1rem+env(safe-area-inset-top))] pb-10">
            <h1 className="font-display text-3xl font-extrabold">{t('Ändra livsmedlet')}</h1>
            <FoodForm
              uid={uid}
              food={editingFood}
              proteinOnly={proteinOnly}
              onSaved={(saved) => {
                // What is being logged, or the entry being changed, gets the corrected values too.
                setLogging({ ...logging, item: foodItem(saved), food: saved })
                setEditingFood(null)
              }}
              onCancel={() => setEditingFood(null)}
            />
          </div>
        </div>
      )}

      {logging && !editingFood && (
        <LogSheet
          item={logging.item}
          initialAmount={logging.amount}
          lastAmount={changing ? null : lastAmountOf(logging.item)}
          initialMeal={logging.meal}
          proteinOnly={proteinOnly}
          food={logging.food}
          favourite={favouriteOf(logging.food)}
          onSave={(amount, meal) => log(logging, amount, meal)}
          onDelete={
            changing
              ? () => {
                  deleteEntry(uid, logging.date, changing.id)
                  setLogging(null)
                }
              : undefined
          }
          onEditFood={editable ? () => setEditingFood(editable) : undefined}
          onClose={() => setLogging(null)}
        />
      )}
    </>
  )
}
