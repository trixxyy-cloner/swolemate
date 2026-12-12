import { useId, useState, type FormEvent } from 'react'
import { formatWhole, type Food } from '../../lib/foods.ts'
import { t } from '../../lib/i18n.ts'
import { AMOUNT_LIMITS, AMOUNT_STEP, MEALS, itemNutrients, quickAmounts, type LogItem, type Meal } from '../../lib/meals.ts'
import { formatGoal, parseGoalInput } from '../../lib/profile.ts'
import { clamp } from '../../lib/templates.ts'
import { StarIcon } from '../icons.tsx'
import { Sheet, primaryButton, secondaryButton } from '../training/ui.tsx'

type LogSheetProps = {
  item: LogItem
  initialAmount: number
  /** How much was logged last time; null when never, or when a logged entry is being changed. */
  lastAmount: number | null
  initialMeal: Meal
  proteinOnly: boolean
  /** The food itself, when at hand: its package size and where its data comes from. */
  food: Food | null
  /** Null hides the star: recipes, and foods that are not at hand. */
  favourite: { on: boolean; toggle: () => void } | null
  onSave: (amount: number, meal: Meal) => void
  /** Given when an entry already logged is being changed. */
  onDelete?: () => void
  /** Given for the person's own foods, whose values can be corrected. */
  onEditFood?: () => void
  onClose: () => void
}

/** How much, and for which meal. */
export function LogSheet({ item, initialAmount, lastAmount, initialMeal, proteinOnly, food, favourite, onSave, onDelete, onEditFood, onClose }: LogSheetProps) {
  const id = useId()
  const [text, setText] = useState(formatGoal(initialAmount))
  const [meal, setMeal] = useState(initialMeal)
  const limits = AMOUNT_LIMITS[item.kind]
  const amount = parseGoalInput(text, limits)
  const nutrients = itemNutrients(item, amount ?? 0)
  const quick = item.kind === 'food' ? quickAmounts(food?.packageGrams ?? null, lastAmount) : []

  function step(direction: 1 | -1) {
    setText(formatGoal(clamp((amount ?? initialAmount) + direction * AMOUNT_STEP[item.kind], limits)))
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    if (amount !== null) onSave(amount, meal)
  }

  const stepButton = 'flex size-14 shrink-0 items-center justify-center rounded-xl bg-line text-2xl font-semibold'

  return (
    <Sheet title={item.name} onClose={onClose}>
      <form onSubmit={submit} className="flex flex-col gap-3">
        <div className="flex flex-col gap-2 rounded-2xl bg-surface p-3">
          <label htmlFor={`${id}-amount`} className="text-center text-sm text-muted">
            {item.kind === 'food' ? t('Gram') : t('Portioner')}
          </label>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => step(-1)} aria-label={t('Minska mängden')} className={stepButton}>
              −
            </button>
            <input
              id={`${id}-amount`}
              inputMode="decimal"
              enterKeyHint="done"
              autoComplete="off"
              value={text}
              onChange={(event) => setText(event.target.value)}
              onFocus={(event) => event.currentTarget.select()}
              aria-invalid={amount === null}
              aria-describedby={`${id}-result`}
              className="h-14 w-full min-w-0 rounded-xl bg-bg text-center font-display text-4xl font-extrabold outline-none focus:ring-2 focus:ring-accent"
            />
            <button type="button" onClick={() => step(1)} aria-label={t('Öka mängden')} className={stepButton}>
              +
            </button>
          </div>
          <p id={`${id}-result`} className="text-center">
            {amount === null ? (
              <span className="font-semibold text-plate-red">
                {t('Mellan {min} och {max} {unit}', { min: formatGoal(limits[0]), max: limits[1], unit: '' })}
              </span>
            ) : proteinOnly ? (
              <span className="font-semibold">{formatWhole(nutrients.protein)} g protein</span>
            ) : (
              <>
                <span className="font-semibold">{formatWhole(nutrients.kcal)} kcal</span>
                <span className="block text-sm text-muted">
                  {t('{protein} g protein, {carbs} g kolhydrater, {fat} g fett', {
                    protein: formatWhole(nutrients.protein),
                    carbs: formatWhole(nutrients.carbs),
                    fat: formatWhole(nutrients.fat),
                  })}
                </span>
              </>
            )}
          </p>
        </div>

        {quick.length > 0 && (
          <div role="group" aria-label={t('Snabbval')} className="grid grid-cols-2 gap-2">
            {quick.map(({ label, grams }) => (
              <button
                key={label}
                type="button"
                onClick={() => setText(formatGoal(grams))}
                aria-pressed={amount === grams}
                className={`h-11 rounded-xl font-semibold ${amount === grams ? 'bg-ink text-bg' : 'bg-line'}`}
              >
                {label}
              </button>
            ))}
          </div>
        )}

        <div role="group" aria-label={t('Måltid')} className="grid grid-cols-2 gap-2">
          {MEALS.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMeal(m.id)}
              aria-pressed={meal === m.id}
              className={`h-11 rounded-xl font-semibold ${meal === m.id ? 'bg-ink text-bg' : 'bg-surface'}`}
            >
              {t(m.label)}
            </button>
          ))}
        </div>

        {favourite && (
          <button type="button" onClick={favourite.toggle} aria-pressed={favourite.on} className={`${secondaryButton} gap-2`}>
            <StarIcon filled={favourite.on} className={`size-5 ${favourite.on ? 'text-plate-yellow' : ''}`} />
            {t('Favorit')}
          </button>
        )}

        {onEditFood && (
          <button type="button" onClick={onEditFood} className={`${secondaryButton} text-link`}>
            {t('Ändra livsmedlet')}
          </button>
        )}

        <button type="submit" disabled={amount === null} className={primaryButton}>
          {onDelete ? t('Spara') : t('Lägg till')}
        </button>
        {onDelete && (
          <button type="button" onClick={onDelete} className={`${secondaryButton} text-plate-red`}>
            {t('Ta bort')}
          </button>
        )}
        {food?.source === 'off' && (
          <p className="text-center text-sm text-muted">
            {t('Per 100 g: {kcal} kcal, {protein} g protein. Sparas i Mina livsmedel. Data från', {
              kcal: formatWhole(food.per100.kcal),
              protein: formatGoal(food.per100.protein),
            })}{' '}
            <a href="https://openfoodfacts.org" target="_blank" rel="noreferrer" className="text-link underline">
              Open Food Facts
            </a>
            .
          </p>
        )}
      </form>
    </Sheet>
  )
}
