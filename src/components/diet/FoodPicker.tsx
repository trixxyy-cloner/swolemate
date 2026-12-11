import { useMemo, useState } from 'react'
import { useBack } from '../../hooks/useBack.ts'
import { useFoodDatabase } from '../../hooks/useFoodDatabase.ts'
import { formatWhole, searchFoods, type Food } from '../../lib/foods.ts'
import { t } from '../../lib/i18n.ts'
import { foodItem, recipeItem, type LogItem } from '../../lib/meals.ts'
import { formatGoal } from '../../lib/profile.ts'
import type { Recipe } from '../../lib/recipes.ts'
import { BarcodeIcon, CloseIcon, StarIcon } from '../icons.tsx'
import { secondaryButton } from '../training/ui.tsx'
import { FoodForm } from './FoodForm.tsx'

/** `food` is null for a recipe. */
export type Picked = { item: LogItem; food: Food | null }

type FoodPickerProps = {
  uid: string
  title: string
  /** Own foods and favourites. */
  foods: Food[]
  recipes: Recipe[]
  proteinOnly: boolean
  onPick: (picked: Picked) => void
  onScan: () => void
  onClose: () => void
}

// More than anyone scrolls through; a longer word narrows it down.
const MAX_RESULTS = 50

function describe({ kind, per }: LogItem, proteinOnly: boolean): string {
  const protein = `${formatGoal(Math.round(per.protein * 10) / 10)} g protein`
  const base = kind === 'food' ? t('per 100 g') : t('per portion')
  return proteinOnly ? `${protein} ${base}` : `${formatWhole(per.kcal)} kcal, ${protein} ${base}`
}

type ResultListProps = { title: string; results: Picked[]; proteinOnly: boolean; onPick: (picked: Picked) => void }

export function ResultList({ title, results, proteinOnly, onPick }: ResultListProps) {
  if (results.length === 0) return null
  return (
    <section className="flex flex-col gap-1.5">
      <h2 className="text-sm font-semibold text-muted">{title}</h2>
      <ul className="flex flex-col rounded-2xl bg-surface">
        {results.map((picked) => (
          <li key={picked.item.refId} className="border-b border-line last:border-b-0">
            <button
              type="button"
              onClick={() => onPick(picked)}
              className="flex min-h-14 w-full items-center justify-between gap-3 px-4 py-2 text-left"
            >
              <span className="flex min-w-0 flex-col">
                <span className="font-semibold">{picked.item.name}</span>
                <span className="text-sm text-muted">{describe(picked.item, proteinOnly)}</span>
              </span>
              {picked.food?.favourite && <StarIcon filled className="size-5 shrink-0 text-plate-yellow" />}
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

/** Full-screen search among own foods, recipes and Livsmedelsverket's database, or make your own. */
export function FoodPicker({ uid, title, foods, recipes, proteinOnly, onPick, onScan, onClose }: FoodPickerProps) {
  const { database, failed, retry } = useFoodDatabase()
  const [query, setQuery] = useState('')
  const [creating, setCreating] = useState(false)
  const searching = query.trim() !== ''
  useBack(onClose)
  useBack(() => setCreating(false), creating)

  const mine = useMemo(() => {
    const matches = <T extends { name: string }>(list: T[]) => (searching ? searchFoods(list, query) : list)
    return {
      foods: matches(foods).map((food) => ({ item: foodItem(food), food })),
      // An empty recipe has nothing to log yet.
      recipes: matches(recipes.filter((r) => r.ingredients.length > 0)).map((r) => ({ item: recipeItem(r, foods), food: null })),
    }
  }, [foods, recipes, query, searching])

  const found = useMemo(() => {
    const saved = new Set(foods.map((f) => f.id))
    return searchFoods(database?.foods ?? [], query)
      .filter((f) => !saved.has(f.id))
      .slice(0, MAX_RESULTS)
      .map((food) => ({ item: foodItem(food), food }))
  }, [database, foods, query])

  const nothing = mine.foods.length + mine.recipes.length + found.length === 0

  return (
    <div className="animate-screen fixed inset-0 z-30 overflow-y-auto bg-bg">
      <div className="mx-auto flex max-w-md flex-col gap-3 px-5 pt-[calc(1rem+env(safe-area-inset-top))] pb-10">
        <div className="flex items-center justify-between">
          <h1 className="font-display text-3xl font-extrabold">{creating ? t('Eget livsmedel') : title}</h1>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('Stäng')}
            className="flex size-11 items-center justify-center rounded-full bg-surface"
          >
            <CloseIcon />
          </button>
        </div>

        {creating ? (
          <FoodForm
            uid={uid}
            food={null}
            draft={{ name: query }}
            proteinOnly={proteinOnly}
            onSaved={(food) => {
              setCreating(false)
              onPick({ item: foodItem(food), food })
            }}
            onCancel={() => setCreating(false)}
          />
        ) : (
          <>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t('Sök, till exempel banan')}
              aria-label={t('Sök livsmedel')}
              autoFocus
              className="h-12 rounded-2xl bg-surface px-4 text-base outline-none focus:ring-2 focus:ring-accent"
            />

            <button type="button" onClick={onScan} className={`${secondaryButton} gap-2`}>
              <BarcodeIcon className="size-5" />
              {t('Scanna streckkod')}
            </button>

            <ResultList title={t('Mina recept')} results={mine.recipes} proteinOnly={proteinOnly} onPick={onPick} />
            <ResultList title={t('Mina livsmedel')} results={mine.foods} proteinOnly={proteinOnly} onPick={onPick} />
            <ResultList title={t('Livsmedelsverket')} results={found} proteinOnly={proteinOnly} onPick={onPick} />

            {failed ? (
              <div className="flex flex-col gap-2">
                <p className="text-muted">{t('Livsmedelsverkets livsmedel gick inte att ladda.')}</p>
                <button type="button" onClick={retry} className={`${secondaryButton} text-link`}>
                  {t('Försök igen')}
                </button>
              </div>
            ) : searching && database === null ? (
              <p className="text-muted">{t('Laddar livsmedel …')}</p>
            ) : (
              nothing && (
                <p className="text-muted">
                  {searching ? t('Inget livsmedel heter så.') : t('Favoriter och egna livsmedel hamnar här.')}
                </p>
              )
            )}

            <button type="button" onClick={() => setCreating(true)} className={`${secondaryButton} text-link`}>
              {t('Skapa eget livsmedel')}
            </button>
          </>
        )}
      </div>
    </div>
  )
}
