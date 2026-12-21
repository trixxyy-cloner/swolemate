import type { Training } from '../../hooks/useTraining.ts'
import { activityOf, cardioKcal, formatCardio, type CardioSession } from '../../lib/cardio.ts'
import { relativeDay } from '../../lib/dates.ts'
import { findExercise } from '../../lib/exercises.ts'
import { t } from '../../lib/i18n.ts'
import { loggedExercises, newRecords } from '../../lib/progress.ts'
import { lastDone, nextTemplate, type Template } from '../../lib/templates.ts'
import { formatKg, formatSets, workoutSetCount, workoutVolume } from '../../lib/workout.ts'
import { ChevronRightIcon } from '../icons.tsx'
import { groupLabel, primaryButton, secondaryButton } from './ui.tsx'

type TrainingHomeProps = {
  training: Training
  now: number
  onStart: (template: Template | null) => void
  onLogAfterwards: () => void
  /** A saved cardio session, or null for a new one. */
  onOpenCardio: (session: CardioSession | null) => void
  onContinue: () => void
  onOpenTemplate: (id: string) => void
  onNewTemplate: () => void
  onOpenPrograms: () => void
  onOpenWorkout: (id: string) => void
  onOpenExercise: (exerciseId: string) => void
}

function countLabel(n: number, one: string, many: string): string {
  return `${n} ${n === 1 ? one : many}`
}

function PlayIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="size-4.5">
      <path d="M7 4l13 8-13 8z" />
    </svg>
  )
}

const row = 'flex min-h-14 w-full items-center justify-between gap-3 border-b border-line py-2.5 text-left last:border-b-0'

export function TrainingHome({ training, now, onStart, onLogAfterwards, onOpenCardio, onContinue, onOpenTemplate, onNewTemplate, onOpenPrograms, onOpenWorkout, onOpenExercise }: TrainingHomeProps) {
  const { templates, workouts, active, exercises } = training
  const next = nextTemplate(templates, workouts)
  const history = [
    ...workouts.map((workout) => ({ at: workout.startedAt, workout, session: null })),
    ...training.cardio.map((session) => ({ at: session.at, workout: null, session })),
  ]
    .sort((a, b) => b.at - a.at)
    .slice(0, 10)
  const recentExercises = loggedExercises(workouts).slice(0, 8)

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-title leading-tight font-bold tracking-tight">{t('Träning')}</h1>

      {active && (
        <div className="flex flex-col gap-4 rounded-3xl bg-surface p-5">
          <div className="flex flex-col gap-1">
            <p className="text-sm text-muted">{t('Pågående pass, startat {when}', { when: relativeDay(active.startedAt, now) })}</p>
            <h2 className="text-[22px] font-bold">{active.name}</h2>
          </div>
          <button type="button" onClick={onContinue} className={primaryButton}>
            {t('Fortsätt passet')}
          </button>
        </div>
      )}

      {templates.length === 0 && !active && (
        <div className="flex flex-col gap-4 rounded-3xl bg-surface p-5">
          <div className="flex flex-col gap-1">
            <h2 className="text-[22px] font-bold">{t('Kom igång')}</h2>
            <p className="text-muted">{t('Välj ett färdigt program för gymmet eller hemma, eller gör ett eget schema.')}</p>
          </div>
          <button type="button" onClick={onOpenPrograms} className={primaryButton}>
            {t('Se färdiga program')}
          </button>
        </div>
      )}

      {templates.length > 0 && (
        <section className="flex flex-col gap-2.5">
          <h2 className={groupLabel}>{t('Mina scheman')}</h2>
          <ul className="flex flex-col rounded-3xl bg-surface py-1">
            {templates.map((template) => {
              const last = lastDone(workouts, template.id)
              const isNext = template.id === next?.id
              const canStart = template.exercises.length > 0 && !active
              return (
                <li key={template.id} className="flex min-h-17 items-center gap-3 border-b border-line pr-3 last:border-b-0">
                  <button type="button" onClick={() => onOpenTemplate(template.id)} className="flex min-h-17 grow flex-col justify-center pl-5 text-left">
                    <span className="text-[17px] font-bold">{template.name}</span>
                    <span className="text-sm text-muted">
                      {isNext ? t('Nästa på tur') : last !== null ? relativeDay(last, now) : t('Inte kört än')}
                      {', '}
                      {countLabel(template.exercises.length, t('övning'), t('övningar'))}
                    </span>
                  </button>
                  {canStart && (
                    <button
                      type="button"
                      onClick={() => onStart(template)}
                      aria-label={t('Starta {name}', { name: template.name })}
                      className={`flex size-12 shrink-0 items-center justify-center rounded-full ${isNext ? 'bg-accent text-on-accent' : 'bg-raised'}`}
                    >
                      <PlayIcon />
                    </button>
                  )}
                </li>
              )
            })}
          </ul>
        </section>
      )}

      <div className="grid grid-cols-2 gap-2.5">
        <button type="button" onClick={onOpenPrograms} className={`${secondaryButton} rounded-2xl text-[15px]`}>
          {t('Färdiga program')}
        </button>
        <button type="button" onClick={onNewTemplate} className={`${secondaryButton} rounded-2xl text-[15px]`}>
          {t('Nytt schema')}
        </button>
        <button type="button" onClick={() => onOpenCardio(null)} className={`${secondaryButton} col-span-2 rounded-2xl text-[15px]`}>
          {t('Motion')}
        </button>
      </div>

      <section className="flex flex-col gap-1">
        <div className="flex items-center justify-between gap-3">
          <h2 className={groupLabel}>{t('Historik')}</h2>
          <div className="flex gap-4">
            {!active && (
              <button type="button" onClick={() => onStart(null)} className="flex min-h-11 items-center text-sm font-semibold">
                {t('Starta tomt pass')}
              </button>
            )}
            <button type="button" onClick={onLogAfterwards} className="flex min-h-11 items-center text-sm font-semibold">
              {t('Logga i efterhand')}
            </button>
          </div>
        </div>
        {history.length === 0 ? (
          <p className="py-2 text-muted">{t('Dina pass hamnar här när du har kört dem.')}</p>
        ) : (
          <ul className="flex flex-col">
            {history.map(({ workout, session }) => {
              if (session) {
                return (
                  <li key={session.id}>
                    <button type="button" onClick={() => onOpenCardio(session)} className={row}>
                      <span className="flex flex-col">
                        <span className="font-semibold">{t(activityOf(session.activity).label)}</span>
                        <span className="text-sm text-muted">{formatCardio({ minutes: session.minutes, kcal: cardioKcal(session) })}</span>
                      </span>
                      <span className="shrink-0 text-sm text-muted">{relativeDay(session.at, now)}</span>
                    </button>
                  </li>
                )
              }
              const record = newRecords(workouts, workout)[0]
              const recordExercise = record && findExercise(exercises, record.exerciseId)
              return (
                <li key={workout.id}>
                  <button type="button" onClick={() => onOpenWorkout(workout.id)} className={row}>
                    <span className="flex flex-col">
                      <span className="font-semibold">{workout.name}</span>
                      {record && recordExercise ? (
                        <span className="text-sm text-link">
                          {t('Rekord: {what}', {
                            what: `${recordExercise.name} ${formatSets([{ weight: record.weight, reps: record.reps, rpe: null, warmup: false }], recordExercise.kind)}`,
                          })}
                        </span>
                      ) : (
                        <span className="text-sm text-muted">
                          {t('{n} set, {kg} kg', { n: workoutSetCount(workout), kg: formatKg(workoutVolume(workout)) })}
                        </span>
                      )}
                    </span>
                    <span className="shrink-0 text-sm text-muted">{relativeDay(workout.startedAt, now)}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      {recentExercises.length > 0 && (
        <section className="flex flex-col gap-1">
          <h2 className={groupLabel}>{t('Mina övningar')}</h2>
          <ul className="flex flex-col">
            {recentExercises.map(({ exerciseId, lastDate }) => (
              <li key={exerciseId}>
                <button type="button" onClick={() => onOpenExercise(exerciseId)} className={row}>
                  <span className="font-semibold">{findExercise(exercises, exerciseId).name}</span>
                  <span className="flex shrink-0 items-center gap-1 text-sm text-muted">
                    {relativeDay(lastDate, now)}
                    <ChevronRightIcon className="size-4" />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
