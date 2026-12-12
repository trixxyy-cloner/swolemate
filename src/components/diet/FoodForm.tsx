import { useId, useState, type FormEvent } from 'react'
import type { Product } from '../../lib/barcode.ts'
import { saveFood } from '../../lib/dietStore.ts'
import { readFoodForm, type Food, type FoodFormValues } from '../../lib/foods.ts'
import { t } from '../../lib/i18n.ts'
import { formatGoal } from '../../lib/profile.ts'
import { updateSharedProduct } from '../../lib/sharedProducts.ts'
import { newId } from '../../lib/store.ts'
import { primaryButton, secondaryButton } from '../training/ui.tsx'

export type FoodDraft = {
  name?: string
  per100?: Product['per100']
  packageGrams?: number | null
  barcode?: string
}

type FoodFormProps = {
  uid: string
  /** The food being changed, or null for a new one. */
  food: Food | null
  /** What is already known about a new food, from the search or the barcode. */
  draft?: FoodDraft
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

export function FoodForm({ uid, food, draft, proteinOnly, onSaved, onCancel }: FoodFormProps) {
  const id = useId()
  const [values, setValues] = useState<FoodFormValues>(() => {
    const known = food?.per100 ?? draft?.per100
    return {
      name: food?.name ?? draft?.name?.trim() ?? '',
      grams: '100',
      kcal: formatGoal(known?.kcal ?? null),
      protein: formatGoal(known?.protein ?? null),
      carbs: formatGoal(known?.carbs ?? null),
      fat: formatGoal(known?.fat ?? null),
      packageGrams: formatGoal(food?.packageGrams ?? draft?.packageGrams ?? null),
    }
  })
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
      source: food?.source ?? (draft?.per100 ? 'off' : 'custom'),
      favourite: food?.favourite ?? false,
      createdAt: food?.createdAt ?? Date.now(),
      barcode: food?.barcode ?? draft?.barcode ?? null,
      packageGrams: result.packageGrams,
    }
    saveFood(uid, saved)
    if (food) updateSharedProduct(uid, saved)
    onSaved(saved)
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <label htmlFor={`${id}-name`} className="text-sm font-semibold text-muted">
        {t('Namn')}
      </label>
      <input
        id={`${id}-name`}
        value={values.name}
        onChange={(event) => change('name', event.target.value)}
        autoFocus={food === null}
        className="h-12 rounded-2xl bg-surface px-4 text-base outline-none focus:ring-2 focus:ring-accent"
      />

      <div className="flex items-center gap-2">
        <label htmlFor={`${id}-grams`} className="text-sm font-semibold text-muted">
          {t('Innehåll per')}
        </label>
        <input
          id={`${id}-grams`}
          inputMode="decimal"
          autoComplete="off"
          value={values.grams}
          onChange={(event) => change('grams', event.target.value)}
          onFocus={(event) => event.currentTarget.select()}
          aria-describedby={`${id}-grams-hint`}
          className="w-16 rounded-lg bg-surface px-2 py-1.5 text-right font-semibold outline-none focus:ring-2 focus:ring-accent"
        />
        <span className="text-sm font-semibold text-muted">g</span>
      </div>
      <p id={`${id}-grams-hint`} className="-mt-1 text-sm text-muted">
        {t('Står värdena per portion? Skriv portionens gram, så räknar appen om till 100 g.')}
      </p>
      <div className="rounded-2xl bg-surface">
        {FIELDS.map(({ key, label, unit }) => (
          <div key={key} className="flex min-h-14 items-center justify-between gap-3 border-b border-line px-4 last:border-b-0">
            <label htmlFor={`${id}-${key}`}>{t(label)}</label>
            <span className="flex items-center gap-1.5">
              <input
                id={`${id}-${key}`}
                inputMode="decimal"
                autoComplete="off"
                value={values[key]}
                onChange={(event) => change(key, event.target.value)}
                className="w-20 rounded-lg bg-bg px-2 py-1.5 text-right font-semibold outline-none focus:ring-2 focus:ring-accent"
              />
              <span className="w-9 text-muted">{unit}</span>
            </span>
          </div>
        ))}
      </div>

      <div className="flex min-h-14 items-center justify-between gap-3 rounded-2xl bg-surface px-4">
        <label htmlFor={`${id}-package`}>{t('Förpackningens vikt')}</label>
        <span className="flex items-center gap-1.5">
          <input
            id={`${id}-package`}
            inputMode="decimal"
            autoComplete="off"
            value={values.packageGrams}
            onChange={(event) => change('packageGrams', event.target.value)}
            aria-describedby={`${id}-package-hint`}
            className="w-20 rounded-lg bg-bg px-2 py-1.5 text-right font-semibold outline-none focus:ring-2 focus:ring-accent"
          />
          <span className="w-9 text-muted">g</span>
        </span>
      </div>
      <p id={`${id}-package-hint`} className="-mt-1 text-sm text-muted">
        {t('Valfritt. Ger snabbval för halva och hela förpackningen.')}
      </p>

      {error && (
        <p role="alert" className="font-semibold text-plate-red">
          {error}
        </p>
      )}
      <button type="submit" className={primaryButton}>
        {t('Spara livsmedlet')}
      </button>
      <button type="button" onClick={onCancel} className={secondaryButton}>
        {t('Tillbaka')}
      </button>
    </form>
  )
}
