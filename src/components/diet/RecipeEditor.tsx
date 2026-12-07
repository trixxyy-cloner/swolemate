import { useId, useState } from 'react'
import { deleteRecipe, saveFood, saveRecipe } from '../../lib/dietStore.ts'
import { formatWhole, type Food } from '../../lib/foods.ts'
import { t } from '../../lib/i18n.ts'
import { AMOUNT_LIMITS, DEFAULT_AMOUNT } from '../../lib/meals.ts'
import { RECIPE_PORTIONS, addIngredient, recipePerPortion, type Recipe } from '../../lib/recipes.ts'
import { clamp } from '../../lib/templates.ts'
import { GoalRow } from '../GoalRow.tsx'
import { CloseIcon } from '../icons.tsx'
import { ScreenHeader, Sheet, SmallStepper, primaryButton, secondaryButton } from '../training/ui.tsx'
import { FoodPicker } from './FoodPicker.tsx'
import { ScanScreen } from './ScanScreen.tsx'

type RecipeEditorProps = {
  uid: string
  /** As it was when the screen opened; a new recipe is stored at its first change. */
  initial: Recipe
  foods: Food[]
  proteinOnly: boolean
  onBack: () => void
}

/** Every change is saved at once, so there is no save button to forget. */
export function RecipeEditor({ uid, initial, foods, proteinOnly, onBack }: RecipeEditorProps) {
  const nameId = useId()
  // Edited here rather than read back from Firestore, so fast taps always build on the latest value.
  const [recipe, setRecipe] = useState(initial)
  const [nameDraft, setNameDraft] = useState<string | null>(null)
  const [picking, setPicking] = useState(false)
  const [scanning, setScanning] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const perPortion = recipePerPortion(recipe, foods)

  function save(next: Recipe) {
    setRecipe(next)
    saveRecipe(uid, next)
  }

  function commitName() {
    if (nameDraft === null) return
    const name = nameDraft.trim()
    if (name && name !== recipe.name) save({ ...recipe, name })
    setNameDraft(null)
  }

  return (
    <div className="flex flex-col gap-4">
      <ScreenHeader title={t('Kost')} onBack={onBack} />

      <div className="flex flex-col gap-1">
        <label htmlFor={nameId} className="text-sm font-semibold text-muted">
          {t('Namn på receptet')}
        </label>
        <input
          id={nameId}
          value={nameDraft ?? recipe.name}
          onChange={(event) => setNameDraft(event.target.value)}
          onBlur={commitName}
          onKeyDown={(event) => {
            if (event.key === 'Enter') event.currentTarget.blur()
          }}
          enterKeyHint="done"
          className="h-14 rounded-2xl bg-surface px-4 font-display text-3xl font-extrabold outline-none focus:ring-2 focus:ring-plate-blue"
        />
      </div>

      <div className="flex min-h-14 items-center justify-between rounded-2xl bg-surface px-4">
        <span>{t('Räcker till')}</span>
        <SmallStepper
          label={t('antal portioner')}
          value={recipe.portions}
          unit={t('port.')}
          step={1}
          onChange={(portions) => save({ ...recipe, portions: clamp(portions, RECIPE_PORTIONS) })}
        />
      </div>

      {recipe.ingredients.length > 0 && (
        <section className="flex flex-col gap-1.5">
          <h2 className="text-sm font-semibold text-muted">{t('Ingredienser till hela receptet')}</h2>
          <ul className="rounded-2xl bg-surface">
            {recipe.ingredients.map((ingredient, index) => (
              <li key={`${ingredient.foodId}-${index}`} className="flex items-center border-b border-line pr-2 last:border-b-0">
                <div className="min-w-0 grow">
                  <GoalRow
                    label={ingredient.name}
                    unit="g"
                    value={ingredient.grams}
                    limits={AMOUNT_LIMITS.food}
                    onSave={(grams) => {
                      if (grams === null) return
                      save({ ...recipe, ingredients: recipe.ingredients.map((i, at) => (at === index ? { ...i, grams } : i)) })
                    }}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => save({ ...recipe, ingredients: recipe.ingredients.filter((_, at) => at !== index) })}
                  aria-label={t('Ta bort {name}', { name: ingredient.name })}
                  className="flex size-11 shrink-0 items-center justify-center"
                >
                  <CloseIcon className="size-5" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <button type="button" onClick={() => setPicking(true)} className={`${secondaryButton} text-link`}>
        {t('Lägg till ingrediens')}
      </button>

      {recipe.ingredients.length > 0 && (
        <div className="flex flex-col gap-0.5 rounded-2xl bg-hero p-5 text-chalk">
          <p className="text-sm text-chalk-muted">{t('En portion')}</p>
          <p className="font-display text-4xl font-extrabold">
            {proteinOnly ? `${formatWhole(perPortion.protein)} g protein` : `${formatWhole(perPortion.kcal)} kcal`}
          </p>
          {!proteinOnly && (
            <p className="text-chalk-muted">
              {t('{protein} g protein, {carbs} g kolhydrater, {fat} g fett', {
                protein: formatWhole(perPortion.protein),
                carbs: formatWhole(perPortion.carbs),
                fat: formatWhole(perPortion.fat),
              })}
            </p>
          )}
        </div>
      )}

      <button type="button" onClick={() => setConfirmDelete(true)} className={`${secondaryButton} text-plate-red`}>
        {t('Ta bort receptet')}
      </button>

      {picking && (
        <FoodPicker
          uid={uid}
          title={t('Välj ingrediens')}
          foods={foods}
          recipes={[]}
          proteinOnly={proteinOnly}
          onClose={() => setPicking(false)}
          onPick={({ food }) => {
            if (food) save(addIngredient(recipe, food, DEFAULT_AMOUNT.food))
            setPicking(false)
          }}
          onScan={() => {
            setPicking(false)
            setScanning(true)
          }}
        />
      )}

      {scanning && (
        <ScanScreen
          uid={uid}
          foods={foods}
          proteinOnly={proteinOnly}
          onClose={() => setScanning(false)}
          onFound={(food) => {
            if (!foods.some((f) => f.id === food.id)) saveFood(uid, food)
            save(addIngredient(recipe, food, DEFAULT_AMOUNT.food))
            setScanning(false)
          }}
        />
      )}

      {confirmDelete && (
        <Sheet title={t('Ta bort {name}?', { name: recipe.name })} onClose={() => setConfirmDelete(false)}>
          <p className="text-muted">{t('Det du redan har loggat ligger kvar.')}</p>
          <button
            type="button"
            onClick={() => {
              deleteRecipe(uid, recipe.id)
              onBack()
            }}
            className={`${primaryButton} bg-plate-red`}
          >
            {t('Ta bort receptet')}
          </button>
          <button type="button" onClick={() => setConfirmDelete(false)} className={secondaryButton}>
            {t('Behåll det')}
          </button>
        </Sheet>
      )}
    </div>
  )
}
