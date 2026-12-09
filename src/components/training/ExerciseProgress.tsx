import { relativeDay, shortDate } from '../../lib/dates.ts'
import { findExercise, type Exercise } from '../../lib/exercises.ts'
import { t } from '../../lib/i18n.ts'
import { exerciseSessions, personalRecords, roundHalf } from '../../lib/progress.ts'
import { formatKg, formatSets, type Workout } from '../../lib/workout.ts'
import { GuideButton } from './GuideButton.tsx'
import { LineChart, type ChartPoint } from './LineChart.tsx'
import { ScreenHeader } from './ui.tsx'

type ExerciseProgressProps = {
  exerciseId: string
  exercises: Exercise[]
  workouts: Workout[]
  now: number
  backLabel: string
  onBack: () => void
}

function Tile({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-2xl bg-surface px-4 py-3">
      <p className="text-sm text-muted">{label}</p>
      <p className="font-display text-3xl leading-none font-extrabold">{value}</p>
    </div>
  )
}

export function ExerciseProgress({ exerciseId, exercises, workouts, now, backLabel, onBack }: ExerciseProgressProps) {
  const exercise = findExercise(exercises, exerciseId)
  const sessions = exerciseSessions(workouts, exerciseId)
  const { heaviest, bestE1rm } = personalRecords(sessions)
  const latest = sessions.at(-1)
  const weighted = exercise.kind === 'weight'
  const timed = exercise.kind === 'time'
  const kg = (v: number) => `${formatKg(v)} kg`
  const unit = timed ? (v: number) => `${Math.round(v)} s` : (v: number) => `${Math.round(v)} reps`

  // Weighted lifts are compared on estimated 1RM; bodyweight and timed ones on their best set.
  const points: ChartPoint[] = sessions.map((s) => {
    const most = Math.max(...s.sets.map((set) => set.reps))
    return {
      value: weighted ? roundHalf(s.best.e1rm) : most,
      label: shortDate(s.date),
      detail: weighted ? `${kg(s.best.weight)} × ${s.best.reps}` : formatSets(s.sets, exercise.kind),
    }
  })
  const first = points[0]
  const last = points.at(-1)
  const chartTitle = weighted ? t('Beräknat 1RM per pass, kg') : timed ? t('Längsta tid per pass, sekunder') : t('Flest reps per pass')
  const format = weighted ? kg : unit

  return (
    <div className="flex flex-col gap-4">
      <ScreenHeader title={backLabel} onBack={onBack} />
      <div className="flex flex-col gap-0.5">
        <div className="flex items-start justify-between gap-3">
          <h1 className="text-[32px] leading-tight font-bold tracking-tight">{exercise.name}</h1>
          <GuideButton exercise={exercise} />
        </div>
        <p className="text-muted">
          {latest ? t(sessions.length === 1 ? '1 pass, senast {when}' : '{n} pass, senast {when}', { n: sessions.length, when: relativeDay(latest.date, now) }) : t('Inte loggad än')}
        </p>
      </div>

      {heaviest && (
        <div className="grid grid-cols-2 gap-2.5">
          {weighted ? (
            <>
              <Tile label={t('Tyngsta lyft')} value={`${formatKg(heaviest.weight)} × ${heaviest.reps}`} />
              <Tile label={t('Beräknat 1RM')} value={bestE1rm ? kg(roundHalf(bestE1rm.value)) : '–'} />
            </>
          ) : (
            <>
              <Tile label={timed ? t('Längsta tid') : t('Flest reps')} value={unit(Math.max(...points.map((p) => p.value)))} />
              <Tile label={t('Antal pass')} value={String(sessions.length)} />
            </>
          )}
        </div>
      )}

      {first && last && points.length >= 2 ? (
        <section className="flex flex-col gap-1 rounded-2xl bg-surface p-4">
          <h2 className="font-display text-xl font-bold">{chartTitle}</h2>
          <LineChart
            points={points}
            formatValue={format}
            formatTick={formatKg}
            summary={t('{title}: från {from} till {to} på {n} pass.', {
              title: chartTitle,
              from: format(first.value),
              to: format(last.value),
              n: points.length,
            })}
          />
        </section>
      ) : (
        sessions.length === 1 && <p className="text-muted">{t('Grafen kommer efter ditt andra pass med övningen.')}</p>
      )}

      {sessions.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="font-display text-xl font-bold">{t('Alla pass')}</h2>
          <ul className="flex flex-col rounded-2xl bg-surface">
            {[...sessions].reverse().map((s) => (
              <li key={s.workoutId} className="flex flex-col border-b border-line px-4 py-2.5 last:border-b-0">
                <span className="flex justify-between gap-2">
                  <span className="font-semibold">{relativeDay(s.date, now)}</span>
                  {weighted && (
                    <span className="text-sm text-muted">1RM {kg(roundHalf(s.best.e1rm))}</span>
                  )}
                </span>
                <span>{formatSets(s.sets, exercise.kind)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
