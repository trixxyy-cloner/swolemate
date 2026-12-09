import type { Training } from '../../hooks/useTraining.ts'
import { relativeDay, todayLabel, workoutsThisWeek } from '../../lib/dates.ts'
import { findExercise } from '../../lib/exercises.ts'
import { t } from '../../lib/i18n.ts'
import { loggedExercises, newRecords } from '../../lib/progress.ts'
import { lastDone, nextTemplate, type Template } from '../../lib/templates.ts'
import { TrophyIcon } from '../icons.tsx'
import { formatKg, formatSets, workoutSetCount, workoutVolume } from '../../lib/workout.ts'
import { PlateRing, linkButton, primaryButton, secondaryButton } from './ui.tsx'

type TrainingHomeProps = {
  training: Training
  now: number
  onStart: (template: Template | null) => void
  onLogAfterwards: () => void
  onContinue: () => void
  onOpenTemplate: (id: string) => void
  onNewTemplate: () => void
  onOpenPrograms: () => void
  onOpenWorkout: (id: string) => void
  onOpenExercise: (exerciseId: string) => void
}

const WEEK_MS = 7 * 24 * 60 * 60 * 1000

function countLabel(n: number, one: string, many: string): string {
  return `${n} ${n === 1 ? one : many}`
}

export function TrainingHome({ training, now, onStart, onLogAfterwards, onContinue, onOpenTemplate, onNewTemplate, onOpenPrograms, onOpenWorkout, onOpenExercise }: TrainingHomeProps) {
  const { templates, workouts, active, exercises } = training
  const next = nextTemplate(templates, workouts)
  const thisWeek = workoutsThisWeek(workouts, now)
  const latest = workouts[0]
  // Records from the latest workout stay on show for a week.
  const record = latest && now - latest.startedAt < WEEK_MS ? newRecords(workouts, latest)[0] : undefined
  const recordExercise = record && findExercise(exercises, record.exerciseId)
  const recentExercises = loggedExercises(workouts).slice(0, 8)

  return (
    <div className="flex flex-col gap-4.5">
      <div className="flex flex-col gap-0.5">
        <p className="text-muted">{todayLabel(now)}</p>
        <h1 className="font-display text-title leading-none font-extrabold">{t('Träning')}</h1>
      </div>

      <div className="flex items-center gap-3">
        {thisWeek > 0 && (
          <div aria-hidden="true" className="flex gap-1.5">
            {Array.from({ length: Math.min(thisWeek, 7) }, (_, i) => (
              <span key={i} className="flex size-5.5 items-center justify-center rounded-full bg-plate-blue">
                <span className="size-1 rounded-full bg-bg" />
              </span>
            ))}
          </div>
        )}
        <p className="font-medium">
          {thisWeek === 0
            ? t('Inga pass än den här veckan')
            : t(thisWeek === 1 ? '1 pass den här veckan' : '{n} pass den här veckan', { n: thisWeek })}
        </p>
      </div>

      {active ? (
        <div className="flex flex-col gap-3.5 rounded-2xl bg-hero p-5 text-chalk">
          <p className="text-sm text-chalk-muted">{t('Pågående pass, startat {when}', { when: relativeDay(active.startedAt, now) })}</p>
          <h2 className="font-display text-6xl leading-none font-extrabold">{active.name}</h2>
          <button type="button" onClick={onContinue} className={primaryButton}>
            {t('Fortsätt passet')}
          </button>
        </div>
      ) : next ? (
        <div className="flex flex-col gap-3.5 rounded-2xl bg-hero p-5 text-chalk">
          <div className="flex items-baseline justify-between">
            <p className="text-sm text-chalk-muted">{t('Nästa pass')}</p>
            <p className="text-sm text-chalk-muted">{countLabel(next.exercises.length, t('övning'), t('övningar'))}</p>
          </div>
          <h2 className="font-display text-6xl leading-none font-extrabold">{next.name}</h2>
          {next.exercises.length > 0 && (
            <p className="text-chalk-muted">
              {next.exercises.map((e) => findExercise(exercises, e.exerciseId).name).join(', ')}
            </p>
          )}
          <button
            type="button"
            onClick={() => (next.exercises.length > 0 ? onStart(next) : onOpenTemplate(next.id))}
            className={primaryButton}
          >
            {next.exercises.length > 0 ? t('Starta pass') : t('Lägg till övningar')}
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-3.5 rounded-2xl bg-hero p-5 text-chalk">
          <h2 className="font-display text-4xl leading-none font-extrabold">{t('Kom igång')}</h2>
          <p className="text-chalk-muted">{t('Välj ett färdigt program för gymmet eller hemma, eller gör ett eget schema.')}</p>
          <button type="button" onClick={onOpenPrograms} className={primaryButton}>
            {t('Se färdiga program')}
          </button>
        </div>
      )}

      <section className="flex flex-col gap-2.5">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-2xl font-bold">{t('Mina scheman')}</h2>
          <button type="button" onClick={onNewTemplate} className={linkButton}>
            {t('Nytt schema')}
          </button>
        </div>
        {templates.length > 0 && (
          <ul className="flex flex-col rounded-2xl bg-surface">
            {templates.map((template, index) => {
              const last = lastDone(workouts, template.id)
              return (
                <li key={template.id} className="border-b border-line last:border-b-0">
                  <button
                    type="button"
                    onClick={() => onOpenTemplate(template.id)}
                    className="flex min-h-16 w-full items-center gap-3.5 px-4 py-3 text-left"
                  >
                    <PlateRing index={index} />
                    <span className="flex grow flex-col">
                      <span className="text-lg font-semibold">{template.name}</span>
                      <span className="text-sm text-muted">
                        {countLabel(template.exercises.length, t('övning'), t('övningar'))}
                        {last !== null && t(', senast {when}', { when: relativeDay(last, now) })}
                      </span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        )}
        {templates.length > 0 && (
          <button type="button" onClick={onOpenPrograms} className={secondaryButton}>
            {t('Färdiga program')}
          </button>
        )}
        {!active && (
          <button type="button" onClick={() => onStart(null)} className={secondaryButton}>
            {t('Starta tomt pass')}
          </button>
        )}
        <button type="button" onClick={onLogAfterwards} className={secondaryButton}>
          {t('Logga i efterhand')}
        </button>
      </section>

      {record && (
        <button
          type="button"
          onClick={() => onOpenExercise(record.exerciseId)}
          className="flex items-center gap-3.5 rounded-2xl border-2 border-plate-green bg-surface px-4 py-3.5 text-left"
        >
          <TrophyIcon className="size-6.5 shrink-0 text-plate-green" />
          <span className="flex flex-col">
            <span className="text-sm text-muted">{t('Nytt personbästa')}</span>
            <span className="text-lg font-semibold">
              {recordExercise?.name} {recordExercise && formatSets([{ weight: record.weight, reps: record.reps, rpe: null, warmup: false }], recordExercise.kind)}
            </span>
          </span>
        </button>
      )}

      {recentExercises.length > 0 && (
        <section className="flex flex-col gap-2.5">
          <h2 className="font-display text-2xl font-bold">{t('Mina övningar')}</h2>
          <ul className="flex flex-col rounded-2xl bg-surface">
            {recentExercises.map(({ exerciseId, lastDate }) => (
              <li key={exerciseId} className="border-b border-line last:border-b-0">
                <button
                  type="button"
                  onClick={() => onOpenExercise(exerciseId)}
                  className="flex min-h-14 w-full items-center justify-between gap-3 px-4 py-2.5 text-left"
                >
                  <span className="font-semibold">{findExercise(exercises, exerciseId).name}</span>
                  <span className="shrink-0 text-sm text-muted">{relativeDay(lastDate, now)}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {workouts.length > 0 && (
        <section className="flex flex-col gap-2.5">
          <h2 className="font-display text-2xl font-bold">{t('Senaste passen')}</h2>
          <ul className="flex flex-col rounded-2xl bg-surface">
            {workouts.slice(0, 10).map((workout) => (
              <li key={workout.id} className="border-b border-line last:border-b-0">
                <button
                  type="button"
                  onClick={() => onOpenWorkout(workout.id)}
                  className="flex min-h-14 w-full items-center justify-between gap-3 px-4 py-2.5 text-left"
                >
                  <span className="flex flex-col">
                    <span className="font-semibold">{workout.name}</span>
                    <span className="text-sm text-muted">
                      {t('{n} set, {kg} kg', { n: workoutSetCount(workout), kg: formatKg(workoutVolume(workout)) })}
                    </span>
                  </span>
                  <span className="shrink-0 text-sm text-muted">{relativeDay(workout.startedAt, now)}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
