import type { Diet } from '../../hooks/useDiet.ts'
import { addDays, keyToTime, todayLabel } from '../../lib/dates.ts'
import { formatWhole, sum, type Nutrients } from '../../lib/foods.ts'
import { locale, t } from '../../lib/i18n.ts'
import { MEALS, entryNutrients, formatAmount, recentItems, type Meal, type MealEntry } from '../../lib/meals.ts'
import type { Profile } from '../../lib/profile.ts'
import type { Recipe } from '../../lib/recipes.ts'
import { BarcodeIcon, ChevronLeftIcon, ChevronRightIcon } from '../icons.tsx'
import { linkButton, primaryButton, secondaryButton } from '../training/ui.tsx'
import { DayCard } from './DayCard.tsx'
import { SupplementCard } from './SupplementCard.tsx'

type DietHomeProps = {
  uid: string
  diet: Diet
  profile: Profile
  date: string
  today: string
  trainingDay: boolean
  onDateChange: (date: string) => void
  onToggleTrainingDay: () => void
  /** Null lets the clock decide the meal. */
  onAdd: (meal: Meal | null) => void
  onScan: () => void
  onAddAgain: (entry: MealEntry) => void
  onEditEntry: (entry: MealEntry) => void
  /** Copies the day before: one meal, or all of it with null. */
  onCopyDayBefore: (meal: Meal | null) => void
  onOpenRecipe: (recipe: Recipe) => void
  onNewRecipe: () => void
  onOpenFoods: () => void
}

export function DietHome({
  uid,
  diet,
  profile,
  date,
  today,
  trainingDay,
  onDateChange,
  onToggleTrainingDay,
  onAdd,
  onScan,
  onAddAgain,
  onEditEntry,
  onCopyDayBefore,
  onOpenRecipe,
  onNewRecipe,
  onOpenFoods,
}: DietHomeProps) {
  const { proteinOnly } = profile
  const entries = diet.days.find((d) => d.date === date)?.entries ?? []
  const dayBefore = diet.days.find((d) => d.date === addDays(date, -1))?.entries ?? []
  const copyLabel = date === today ? t('Samma som igår') : t('Samma som dagen innan')
  const recent = recentItems(diet.days, 10)
  const total = (n: Nutrients) => (proteinOnly ? `${formatWhole(n.protein)} g protein` : `${formatWhole(n.kcal)} kcal`)

  const dayButton = 'flex size-11 items-center justify-center disabled:opacity-30'

  return (
    <div className="flex flex-col gap-4.5">
      <div className="flex flex-col gap-0.5">
        <div className="-ml-3 flex items-center">
          <button type="button" onClick={() => onDateChange(addDays(date, -1))} aria-label={t('Dagen innan')} className={dayButton}>
            <ChevronLeftIcon className="size-5" />
          </button>
          <p aria-live="polite" className="text-muted">
            {todayLabel(keyToTime(date))}
          </p>
          <button
            type="button"
            onClick={() => onDateChange(addDays(date, 1))}
            disabled={date >= today}
            aria-label={t('Dagen efter')}
            className={dayButton}
          >
            <ChevronRightIcon className="size-5" />
          </button>
          {date !== today && (
            <button type="button" onClick={() => onDateChange(today)} className={`${linkButton} ml-auto`}>
              {t('Till idag')}
            </button>
          )}
        </div>
        <div className="flex items-center justify-between">
          <h1 className="text-title leading-tight font-bold tracking-tight">{t('Mat')}</h1>
          {/* The day type only decides the calorie target. */}
          {!proteinOnly && (
            <button
              type="button"
              onClick={onToggleTrainingDay}
              aria-label={trainingDay ? t('Träningsdag, byt till vilodag') : t('Vilodag, byt till träningsdag')}
              className={`flex h-11 items-center rounded-full px-4 text-sm font-semibold ${trainingDay ? 'bg-ink text-bg' : 'bg-surface'}`}
            >
              {trainingDay ? t('Träningsdag') : t('Vilodag')}
            </button>
          )}
        </div>
      </div>

      <DayCard
        eaten={sum(entries.map(entryNutrients))}
        targets={profile.targets}
        trainingDay={trainingDay}
        proteinOnly={proteinOnly}
      />

      <div className="grid grid-cols-3 gap-2.5">
        <button type="button" onClick={onScan} className={`${primaryButton} col-span-2 gap-2.5`}>
          <BarcodeIcon />
          {t('Scanna')}
        </button>
        <button
          type="button"
          onClick={() => onAdd(null)}
          className="h-14 rounded-full bg-surface px-3 leading-tight font-semibold"
        >
          {t('Utan streckkod')}
        </button>
      </div>

      {recent.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="text-sm font-semibold text-muted">{t('Lägg till igen')}</h2>
          <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1">
            {recent.map((entry) => (
              <button
                key={entry.refId}
                type="button"
                onClick={() => onAddAgain(entry)}
                className="flex h-11 max-w-56 shrink-0 items-center rounded-full bg-surface px-4 font-semibold"
              >
                <span className="truncate">+ {entry.name}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {entries.length === 0 && dayBefore.length > 0 && (
        <button type="button" onClick={() => onCopyDayBefore(null)} className={secondaryButton}>
          {t('{copy}, hela dagen', { copy: copyLabel })}
        </button>
      )}

      {MEALS.map((meal) => {
        const eaten = entries.filter((e) => e.meal === meal.id)
        const canCopy = eaten.length === 0 && dayBefore.some((e) => e.meal === meal.id)
        return (
          <section key={meal.id} className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-bold">{t(meal.label)}</h2>
              <span className="flex items-center gap-3">
                {eaten.length > 0 && <span className="text-muted">{total(sum(eaten.map(entryNutrients)))}</span>}
                {canCopy && (
                  <button
                    type="button"
                    onClick={() => onCopyDayBefore(meal.id)}
                    aria-label={t('{copy}, {meal}', { copy: copyLabel, meal: t(meal.label).toLocaleLowerCase(locale()) })}
                    className={linkButton}
                  >
                    {copyLabel}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onAdd(meal.id)}
                  aria-label={t('Lägg till, {meal}', { meal: t(meal.label).toLocaleLowerCase(locale()) })}
                  className="flex size-11 items-center justify-center rounded-full bg-surface text-2xl font-semibold"
                >
                  +
                </button>
              </span>
            </div>
            {eaten.length > 0 && (
              <ul className="flex flex-col rounded-3xl bg-surface">
                {eaten.map((entry) => {
                  const nutrients = entryNutrients(entry)
                  return (
                    <li key={entry.id} className="border-b border-line last:border-b-0">
                      <button
                        type="button"
                        onClick={() => onEditEntry(entry)}
                        className="flex min-h-14 w-full items-center justify-between gap-3 px-4 py-2.5 text-left"
                      >
                        <span className="flex min-w-0 flex-col">
                          <span className="font-semibold">{entry.name}</span>
                          <span className="text-sm text-muted">
                            {formatAmount(entry.kind, entry.amount)}
                            {!proteinOnly && `, ${formatWhole(nutrients.protein)} g protein`}
                          </span>
                        </span>
                        <span className="shrink-0">
                          {proteinOnly ? `${formatWhole(nutrients.protein)} g` : formatWhole(nutrients.kcal)}
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>
        )
      })}

      <SupplementCard uid={uid} date={date} />

      <section className="flex flex-col gap-2.5">
        <div className="flex items-baseline justify-between">
          <h2 className="text-xl font-bold">{t('Mina recept')}</h2>
          <button type="button" onClick={onNewRecipe} className={linkButton}>
            {t('Nytt recept')}
          </button>
        </div>
        {diet.recipes.length > 0 && (
          <ul className="flex flex-col rounded-3xl bg-surface">
            {diet.recipes.map((recipe) => (
              <li key={recipe.id} className="border-b border-line last:border-b-0">
                <button
                  type="button"
                  onClick={() => onOpenRecipe(recipe)}
                  className="flex min-h-14 w-full items-center justify-between gap-3 px-4 py-2.5 text-left"
                >
                  <span className="font-semibold">{recipe.name}</span>
                  <span className="shrink-0 text-sm text-muted">{formatAmount('recipe', recipe.portions)}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <button type="button" onClick={onOpenFoods} className={secondaryButton}>
          {t('Mina livsmedel')}
        </button>
      </section>
    </div>
  )
}
