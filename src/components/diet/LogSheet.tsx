import { useId, useState, type FormEvent } from 'react'
import { formatWhole, type Food } from '../../lib/foods.ts'
import { AMOUNT_LIMITS, AMOUNT_STEP, MEALS, itemNutrients, type LogItem, type Meal } from '../../lib/meals.ts'
import { formatGoal, parseGoalInput } from '../../lib/profile.ts'
import { clamp } from '../../lib/templates.ts'
import { StarIcon } from '../icons.tsx'
import { Sheet, primaryButton, secondaryButton } from '../training/ui.tsx'

type LogSheetProps = {
  item: LogItem
  initialAmount: number
  initialMeal: Meal
  proteinOnly: boolean
  /** The food itself, when at hand: its package size and where its data comes from. */
  food: Food | null
  /** Null hides the star: recipes, and foods that are not at hand. */
  favourite: { on: boolean; toggle: () => void } | null
  onSave: (amount: number, meal: Meal) => void
  /** Given when an entry already logged is being changed. */
  onDelete?: () => void
  onClose: () => void
}

/** How much, and for which meal. */
export function LogSheet({ item, initialAmount, initialMeal, proteinOnly, food, favourite, onSave, onDelete, onClose }: LogSheetProps) {
  const id = useId()
  const [text, setText] = useState(formatGoal(initialAmount))
  const [meal, setMeal] = useState(initialMeal)
  const limits = AMOUNT_LIMITS[item.kind]
  const amount = parseGoalInput(text, limits)
  const nutrients = itemNutrients(item, amount ?? 0)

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
            {item.kind === 'food' ? 'Gram' : 'Portioner'}
          </label>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => step(-1)} aria-label="Minska mängden" className={stepButton}>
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
              className="h-14 w-full min-w-0 rounded-xl bg-bg text-center font-display text-4xl font-extrabold outline-none focus:ring-2 focus:ring-plate-blue"
            />
            <button type="button" onClick={() => step(1)} aria-label="Öka mängden" className={stepButton}>
              +
            </button>
          </div>
          <p id={`${id}-result`} className="text-center">
            {amount === null ? (
              <span className="font-semibold text-plate-red">
                Mellan {formatGoal(limits[0])} och {limits[1]}
              </span>
            ) : proteinOnly ? (
              <span className="font-semibold">{formatWhole(nutrients.protein)} g protein</span>
            ) : (
              <>
                <span className="font-semibold">{formatWhole(nutrients.kcal)} kcal</span>
                <span className="block text-sm text-muted">
                  {formatWhole(nutrients.protein)} g protein, {formatWhole(nutrients.carbs)} g kolhydrater,{' '}
                  {formatWhole(nutrients.fat)} g fett
                </span>
              </>
            )}
          </p>
        </div>

        {food?.packageGrams && (
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: '100 g', grams: 100 },
              { label: `Hela, ${formatGoal(food.packageGrams)} g`, grams: food.packageGrams },
            ].map(({ label, grams }) => (
              <button key={label} type="button" onClick={() => setText(formatGoal(grams))} className="h-11 rounded-xl bg-line font-semibold">
                {label}
              </button>
            ))}
          </div>
        )}

        <div role="group" aria-label="Måltid" className="grid grid-cols-2 gap-2">
          {MEALS.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMeal(m.id)}
              aria-pressed={meal === m.id}
              className={`h-11 rounded-xl font-semibold ${meal === m.id ? 'bg-ink text-bg' : 'bg-surface'}`}
            >
              {m.label}
            </button>
          ))}
        </div>

        {favourite && (
          <button type="button" onClick={favourite.toggle} aria-pressed={favourite.on} className={`${secondaryButton} gap-2`}>
            <StarIcon filled={favourite.on} className={`size-5 ${favourite.on ? 'text-plate-yellow' : ''}`} />
            Favorit
          </button>
        )}

        <button type="submit" disabled={amount === null} className={primaryButton}>
          {onDelete ? 'Spara' : 'Lägg till'}
        </button>
        {onDelete && (
          <button type="button" onClick={onDelete} className={`${secondaryButton} text-plate-red`}>
            Ta bort
          </button>
        )}
        {food?.source === 'off' && (
          <p className="text-center text-sm text-muted">
            Per 100 g: {formatWhole(food.per100.kcal)} kcal, {formatGoal(food.per100.protein)} g protein. Sparas i Mina livsmedel. Data från{' '}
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
