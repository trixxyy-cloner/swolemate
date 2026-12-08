import { useState } from 'react'
import { relativeDay } from '../../lib/dates.ts'
import { findExercise, type Exercise } from '../../lib/exercises.ts'
import { t } from '../../lib/i18n.ts'
import { deleteWorkout } from '../../lib/trainingStore.ts'
import { formatKg, formatSets, workingSets, workoutSetCount, workoutVolume, type Workout } from '../../lib/workout.ts'
import { newRecords } from '../../lib/progress.ts'
import { TrophyIcon } from '../icons.tsx'
import { ScreenHeader, Sheet, linkButton, primaryButton, secondaryButton } from './ui.tsx'

type WorkoutDetailProps = {
  uid: string
  workout: Workout
  /** Finished workouts, to tell which sets were records. */
  history: Workout[]
  exercises: Exercise[]
  now: number
  onBack: () => void
  onEdit: () => void
  onOpenExercise: (exerciseId: string) => void
}

export function WorkoutDetail({ uid, workout, history, exercises, now, onBack, onEdit, onOpenExercise }: WorkoutDetailProps) {
  const [confirmDelete, setConfirmDelete] = useState(false)
  const records = new Set(newRecords(history, workout).map((r) => r.exerciseId))
  const minutes = workout.finishedAt === null ? null : Math.round((workout.finishedAt - workout.startedAt) / 60_000)

  function remove() {
    deleteWorkout(uid, workout.id)
    onBack()
  }

  return (
    <div className="flex flex-col gap-4">
      <ScreenHeader title={t('Träning')} onBack={onBack}>
        <button type="button" onClick={onEdit} className={linkButton}>
          {t('Ändra')}
        </button>
      </ScreenHeader>
      <div className="flex flex-col gap-0.5">
        <p className="text-muted">
          {relativeDay(workout.startedAt, now)}
          {/* Logged afterwards, it has no length. */}
          {minutes !== null && minutes > 0 && `, ${minutes} min`}
        </p>
        <h1 className="font-display text-title leading-none font-extrabold">{workout.name}</h1>
        <p className="text-muted">
          {t('{n} set, {kg} kg totalt', { n: workoutSetCount(workout), kg: formatKg(workoutVolume(workout)) })}
        </p>
      </div>

      <ul className="flex flex-col gap-2">
        {workout.exercises
          .filter((e) => e.sets.length > 0)
          .map((item, i) => {
            const exercise = findExercise(exercises, item.exerciseId)
            const warmups = item.sets.filter((s) => s.warmup)
            const rpes = workingSets(item).flatMap((s) => (s.rpe === null ? [] : [s.rpe]))
            return (
              <li key={`${item.exerciseId}-${i}`}>
                <button
                  type="button"
                  onClick={() => onOpenExercise(item.exerciseId)}
                  className="flex w-full flex-col gap-0.5 rounded-2xl bg-surface px-4 py-3 text-left"
                >
                <span className="flex items-center justify-between gap-2">
                  <span className="font-semibold">{exercise.name}</span>
                  {records.has(item.exerciseId) && (
                    <span className="flex items-center gap-1 text-sm font-semibold">
                      <TrophyIcon className="size-4.5 text-plate-green" />
                      {t('Personbästa')}
                    </span>
                  )}
                </span>
                {workingSets(item).length > 0 && <span>{formatSets(workingSets(item), exercise.kind)}</span>}
                {warmups.length > 0 && (
                  <span className="text-sm text-muted">{t('Uppvärmning: {sets}', { sets: formatSets(warmups, exercise.kind) })}</span>
                )}
                {rpes.length > 0 && <span className="text-sm text-muted">RPE {rpes.join(', ')}</span>}
                </button>
              </li>
            )
          })}
      </ul>

      <button type="button" onClick={() => setConfirmDelete(true)} className={`${secondaryButton} text-plate-red`}>
        {t('Ta bort passet')}
      </button>

      {confirmDelete && (
        <Sheet title={t('Ta bort passet?')} onClose={() => setConfirmDelete(false)}>
          <p className="text-muted">{t('Setten försvinner för gott.')}</p>
          <button type="button" onClick={remove} className={`${primaryButton} bg-plate-red`}>
            {t('Ta bort passet')}
          </button>
          <button type="button" onClick={() => setConfirmDelete(false)} className={secondaryButton}>
            {t('Behåll det')}
          </button>
        </Sheet>
      )}
    </div>
  )
}
