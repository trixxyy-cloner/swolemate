import { useEffect } from 'react'
import { useDiet } from '../hooks/useDiet.ts'
import { useNow } from '../hooks/useNow.ts'
import { useTraining } from '../hooks/useTraining.ts'
import { cardioOn, cardioTotals, formatCardio } from '../lib/cardio.ts'
import { addDays, dateKey, keyToTime, relativeDay, todayLabel } from '../lib/dates.ts'
import { formatWhole, sum } from '../lib/foods.ts'
import { locale, t } from '../lib/i18n.ts'
import { entryNutrients, isTrainingDay, progressPercent } from '../lib/meals.ts'
import type { Profile } from '../lib/profile.ts'
import { nextTemplate, type Template } from '../lib/templates.ts'
import { mondayOf } from '../lib/week.ts'
import { Loader } from './Loader.tsx'
import { groupLabel, roundButton } from './training/ui.tsx'

type TodayTabProps = {
  uid: string
  profile: Profile
  onStart: (template: Template) => void
  onContinue: () => void
  onOpenTraining: () => void
  onOpenFood: () => void
}

// Once per app start: a running workout opens by itself the first time, but not every time Idag is visited.
let checkedForRunning = false

function greeting(now: number): string {
  const hour = new Date(now).getHours()
  if (hour < 10) return t('God morgon')
  if (hour < 18) return t('God eftermiddag')
  return t('God kväll')
}

function PlayIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="size-5">
      <path d="M7 4l13 8-13 8z" />
    </svg>
  )
}

function PlusIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" className="size-5.5">
      <path d="M12 5v14M5 12h14" />
    </svg>
  )
}

/** The start screen: a calm look at the day, with one step to training or food. */
export function TodayTab({ uid, profile, onStart, onContinue, onOpenTraining, onOpenFood }: TodayTabProps) {
  const training = useTraining(uid)
  const diet = useDiet(uid)
  const now = useNow(60_000)
  const today = dateKey(now)
  const { active } = training

  useEffect(() => {
    if (training.loading || checkedForRunning) return
    checkedForRunning = true
    if (active) onContinue()
  }, [training.loading, active, onContinue])

  if (training.loading || diet.loading) return <Loader />

  const next = nextTemplate(training.templates, training.workouts)
  const day = diet.days.find((d) => d.date === today)
  const eaten = sum((day?.entries ?? []).map(entryNutrients))
  const { proteinOnly, targets } = profile
  const trainingDay = isTrainingDay(today, day, training.workouts)
  const kcalTarget = trainingDay ? targets.trainingKcal : targets.restKcal
  const [value, target, unit] = proteinOnly ? [eaten.protein, targets.protein, ' g protein'] : [eaten.kcal, kcalTarget, ' kcal']
  const left = Math.round(target) - Math.round(value)
  const proteinLeft = Math.max(0, Math.round(targets.protein) - Math.round(eaten.protein))

  const cardioToday = cardioOn(training.cardio, today)

  const monday = mondayOf(today)
  const week = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(monday, i)
    return {
      date,
      letter: new Intl.DateTimeFormat(locale(), { weekday: 'narrow' }).format(keyToTime(date)),
      trained: training.workouts.some((w) => dateKey(w.startedAt) === date) || cardioOn(training.cardio, date).length > 0,
    }
  })
  const trainedDays = week.filter((d) => d.trained).length

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1.5">
        <p className="text-muted">{todayLabel(now)}</p>
        <h1 className="text-title leading-tight font-bold tracking-tight">{greeting(now)}.</h1>
      </div>

      <section className="flex items-center gap-4 rounded-3xl bg-surface p-5">
        <div className="flex grow flex-col gap-1">
          <h2 className={groupLabel}>{t('Träning')}</h2>
          {active ? (
            <>
              <p className="text-[22px] font-bold">{t('{name} pågår', { name: active.name })}</p>
              <p className="text-sm text-muted">{t('Pågående pass, startat {when}', { when: relativeDay(active.startedAt, now) })}</p>
            </>
          ) : next && next.exercises.length > 0 ? (
            <>
              <p className="text-[22px] font-bold">{t('{name} väntar', { name: next.name })}</p>
              <p className="text-sm text-muted">
                {next.exercises.length} {next.exercises.length === 1 ? t('övning') : t('övningar')}
              </p>
            </>
          ) : (
            <>
              <p className="text-[22px] font-bold">{t('Kom igång')}</p>
              <p className="text-sm text-muted">{t('Välj ett färdigt program för gymmet eller hemma, eller gör ett eget schema.')}</p>
            </>
          )}
          {cardioToday.length > 0 && (
            <p className="text-sm text-link">{t('Motion idag: {what}', { what: formatCardio(cardioTotals(cardioToday)) })}</p>
          )}
        </div>
        {active ? (
          <button type="button" onClick={onContinue} aria-label={t('Fortsätt passet')} className={`${roundButton} bg-accent text-on-accent`}>
            <PlayIcon />
          </button>
        ) : next && next.exercises.length > 0 ? (
          <button type="button" onClick={() => onStart(next)} aria-label={t('Starta {name}', { name: next.name })} className={`${roundButton} bg-accent text-on-accent`}>
            <PlayIcon />
          </button>
        ) : (
          <button type="button" onClick={onOpenTraining} aria-label={t('Träning')} className={`${roundButton} bg-raised`}>
            <PlayIcon />
          </button>
        )}
      </section>

      <section className="flex flex-col gap-3.5 rounded-3xl bg-surface p-5">
        <div className="flex items-center gap-4">
          <div className="flex grow flex-col gap-1">
            <h2 className={groupLabel}>{t('Mat')}</h2>
            <p className="text-[22px] font-bold">
              {t(left >= 0 ? '{n} kvar' : '{n} över', { n: `${formatWhole(Math.abs(left))}${unit}` })}
            </p>
            {!proteinOnly && <p className="text-sm text-muted">{t('{n} kvar', { n: `${formatWhole(proteinLeft)} g protein` })}</p>}
          </div>
          <button type="button" onClick={onOpenFood} aria-label={t('Lägg till mat')} className={`${roundButton} bg-raised`}>
            <PlusIcon />
          </button>
        </div>
        <div aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-raised">
          <div className="h-full rounded-full bg-accent" style={{ width: `${progressPercent(value, target)}%` }} />
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className={groupLabel}>{t('Veckan, {n} pass', { n: trainedDays })}</h2>
        <ol className="grid grid-cols-7 gap-1.5 text-center text-[13px] text-muted">
          {week.map((d) => (
            <li key={d.date} className="flex flex-col items-center gap-1.5">
              <span
                className={`size-7.5 rounded-full ${d.trained ? 'bg-accent' : d.date === today ? 'border-2 border-ink' : 'bg-surface'}`}
              />
              <span className={d.date === today ? 'font-bold text-ink' : ''}>{d.letter}</span>
              {d.trained && <span className="sr-only">{t('tränade')}</span>}
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
