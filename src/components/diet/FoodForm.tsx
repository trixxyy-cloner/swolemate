import { useId, useState, type FormEvent } from 'react'
import { saveFood } from '../../lib/dietStore.ts'
import { readFoodForm, type Food, type FoodFormValues } from '../../lib/foods.ts'
import { formatGoal } from '../../lib/profile.ts'
import { newId } from '../../lib/store.ts'
import { primaryButton, secondaryButton } from '../training/ui.tsx'

type FoodFormProps = {
  uid: string
  /** The food being changed, or null for a new one. */
  food: Food | null
  initialName?: string
  proteinOnly: boolean
  onSaved: (food: Food) => void
  onCancel: () => void
}

const FIELDS = [
  { key: 'kcal', label: 'Kalorier', unit: 'kcal' },
  { key: 'protein', label: 'Protein', unit: 'g' },
  { key: 'carbs', label: 'Kolhydrater', unit: 'g' },
  { key: 'fat', label: 'Fett', unit: 'g' },
] as const

export function FoodForm({ uid, food, initialName = '', proteinOnly, onSaved, onCancel }: FoodFormProps) {
  const id = useId()
  const [values, setValues] = useState<FoodFormValues>(() => ({
    name: food?.name ?? initialName.trim(),
    kcal: formatGoal(food?.per100.kcal ?? null),
    protein: formatGoal(food?.per100.protein ?? null),
    carbs: formatGoal(food?.per100.carbs ?? null),
    fat: formatGoal(food?.per100.fat ?? null),
  }))
  const [error, setError] = useState<string | null>(null)

  function change(key: keyof FoodFormValues, value: string) {
    setValues((current) => ({ ...current, [key]: value }))
    setError(null)
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    const result = readFoodForm(values, proteinOnly)
    if (!result.ok) {
      setError(result.error)
      return
    }
    const saved: Food = {
      id: food?.id ?? newId(uid, 'foods'),
      name: result.name,
      per100: result.per100,
      source: 'custom',
      favourite: food?.favourite ?? false,
      createdAt: food?.createdAt ?? Date.now(),
    }
    saveFood(uid, saved)
    onSaved(saved)
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <label htmlFor={`${id}-name`} className="text-sm font-semibold text-muted">
        Namn
      </label>
      <input
        id={`${id}-name`}
        value={values.name}
        onChange={(event) => change('name', event.target.value)}
        autoFocus={food === null}
        className="h-12 rounded-2xl bg-surface px-4 text-base outline-none focus:ring-2 focus:ring-plate-blue"
      />

      <h2 className="text-sm font-semibold text-muted">Innehåll per 100 g</h2>
      <div className="rounded-2xl bg-surface">
        {FIELDS.map(({ key, label, unit }) => (
          <div key={key} className="flex min-h-14 items-center justify-between gap-3 border-b border-line px-4 last:border-b-0">
            <label htmlFor={`${id}-${key}`}>{label}</label>
            <span className="flex items-center gap-1.5">
              <input
                id={`${id}-${key}`}
                inputMode="decimal"
                autoComplete="off"
                value={values[key]}
                onChange={(event) => change(key, event.target.value)}
                className="w-20 rounded-lg bg-bg px-2 py-1.5 text-right font-semibold outline-none focus:ring-2 focus:ring-plate-blue"
              />
              <span className="w-9 text-muted">{unit}</span>
            </span>
          </div>
        ))}
      </div>

      {error && (
        <p role="alert" className="font-semibold text-plate-red">
          {error}
        </p>
      )}
      <button type="submit" className={primaryButton}>
        Spara livsmedlet
      </button>
      <button type="button" onClick={onCancel} className={secondaryButton}>
        Tillbaka
      </button>
    </form>
  )
}
