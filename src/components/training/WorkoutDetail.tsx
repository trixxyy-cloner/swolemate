import { useState } from 'react'
import { relativeDay } from '../../lib/dates.ts'
import { findExercise, type Exercise } from '../../lib/exercises.ts'
import { deleteWorkout } from '../../lib/trainingStore.ts'
import { formatKg, formatSets, workingSets, workoutSetCount, workoutVolume, type Workout } from '../../lib/workout.ts'
import { ScreenHeader, Sheet, primaryButton, secondaryButton } from './ui.tsx'

type WorkoutDetailProps = { uid: string; workout: Workout; exercises: Exercise[]; now: number; onBack: () => void }

export function WorkoutDetail({ uid, workout, exercises, now, onBack }: WorkoutDetailProps) {
  const [confirmDelete, setConfirmDelete] = useState(false)
  const minutes = workout.finishedAt === null ? null : Math.round((workout.finishedAt - workout.startedAt) / 60_000)

  function remove() {
    deleteWorkout(uid, workout.id)
    onBack()
  }

  return (
    <div className="flex flex-col gap-4">
      <ScreenHeader title="Träning" onBack={onBack} />
      <div className="flex flex-col gap-0.5">
        <p className="text-muted">
          {relativeDay(workout.startedAt, now)}
          {minutes !== null && `, ${minutes} min`}
        </p>
        <h1 className="font-display text-title leading-none font-extrabold">{workout.name}</h1>
        <p className="text-muted">
          {workoutSetCount(workout)} set, {formatKg(workoutVolume(workout))} kg totalt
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
              <li key={`${item.exerciseId}-${i}`} className="flex flex-col gap-0.5 rounded-2xl bg-surface px-4 py-3">
                <p className="font-semibold">{exercise.name}</p>
                {workingSets(item).length > 0 && <p>{formatSets(workingSets(item), exercise.kind)}</p>}
                {warmups.length > 0 && (
                  <p className="text-sm text-muted">Uppvärmning: {formatSets(warmups, exercise.kind)}</p>
                )}
                {rpes.length > 0 && <p className="text-sm text-muted">RPE {rpes.join(', ')}</p>}
              </li>
            )
          })}
      </ul>

      <button type="button" onClick={() => setConfirmDelete(true)} className={`${secondaryButton} text-plate-red`}>
        Ta bort passet
      </button>

      {confirmDelete && (
        <Sheet title="Ta bort passet?" onClose={() => setConfirmDelete(false)}>
          <p className="text-muted">Setten försvinner för gott.</p>
          <button type="button" onClick={remove} className={`${primaryButton} bg-plate-red`}>
            Ta bort passet
          </button>
          <button type="button" onClick={() => setConfirmDelete(false)} className={secondaryButton}>
            Behåll det
          </button>
        </Sheet>
      )}
    </div>
  )
}
