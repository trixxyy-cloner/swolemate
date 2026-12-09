import { useId, useState } from 'react'
import { useBack } from '../../hooks/useBack.ts'
import { dateKey } from '../../lib/dates.ts'
import { findExercise, type Exercise } from '../../lib/exercises.ts'
import { t } from '../../lib/i18n.ts'
import { saveWorkout } from '../../lib/trainingStore.ts'
import { addExercise, type Workout } from '../../lib/workout.ts'
import { applyEdit, draftOf, prefilled, readSet, withExtraSet, type ExerciseDraft, type SetDraft } from '../../lib/workoutEdit.ts'
import { CloseIcon } from '../icons.tsx'
import { ExercisePicker } from './ExercisePicker.tsx'
import { ScreenHeader, Sheet, linkButton, primaryButton, secondaryButton } from './ui.tsx'

type WorkoutEditorProps = {
  uid: string
  /** A saved workout to correct, or a new unfinished one to log afterwards. */
  workout: Workout
  /** Finished workouts, for the values from last time. */
  history: Workout[]
  exercises: Exercise[]
  now: number
  backLabel: string
  onBack: () => void
}

/** The whole workout as a list to fill in, without clock or timer. */
export function WorkoutEditor({ uid, workout, history, exercises, now, backLabel, onBack }: WorkoutEditorProps) {
  const dayId = useId()
  const isNew = workout.finishedAt === null
  const today = dateKey(now)
  const kindOf = (exerciseId: string) => findExercise(exercises, exerciseId).kind
  const [day, setDay] = useState(() => dateKey(workout.startedAt))
  const [drafts, setDrafts] = useState<ExerciseDraft[]>(() =>
    isNew ? workout.exercises.map((e) => prefilled(e, history, kindOf(e.exerciseId))) : draftOf(workout),
  )
  const [changed, setChanged] = useState(false)
  const [picking, setPicking] = useState(false)
  const [confirmLeave, setConfirmLeave] = useState(false)
  const [error, setError] = useState<'invalid' | 'empty' | null>(null)
  // Back with something typed asks first, as nothing is stored until Spara.
  useBack(() => setConfirmLeave(true), changed && !confirmLeave)

  function change(next: ExerciseDraft[]) {
    setDrafts(next)
    setChanged(true)
    setError(null)
  }

  const changeExercise = (index: number, next: ExerciseDraft) => change(drafts.map((e, i) => (i === index ? next : e)))

  function save() {
    const result = applyEdit(workout, drafts, day, kindOf)
    if (!result.ok) {
      setError(result.reason)
      return
    }
    saveWorkout(uid, result.workout)
    onBack()
  }

  return (
    <div className="flex flex-col gap-4">
      <ScreenHeader title={backLabel} onBack={() => (changed ? setConfirmLeave(true) : onBack())} />
      <div className="flex flex-col gap-0.5">
        <p className="text-muted">{isNew ? t('Logga i efterhand') : t('Ändra passet')}</p>
        <h1 className="font-display text-title leading-none font-extrabold">{workout.name}</h1>
      </div>

      <div className="flex min-h-14 items-center justify-between gap-3 rounded-2xl bg-surface px-4">
        <label htmlFor={dayId}>{t('Dag')}</label>
        <input
          id={dayId}
          type="date"
          value={day}
          max={today}
          // Clearing the field, or typing a day to come, keeps the day chosen before.
          onChange={(event) => {
            const next = event.target.value
            if (next === '' || next > today) return
            setDay(next)
            setChanged(true)
          }}
          className="h-11 rounded-lg bg-bg px-2 font-semibold outline-none focus:ring-2 focus:ring-plate-blue"
        />
      </div>

      {drafts.map((draft, i) => (
        <ExerciseCard
          key={i}
          draft={draft}
          exercise={findExercise(exercises, draft.exerciseId)}
          showErrors={error === 'invalid'}
          onChange={(next) => changeExercise(i, next)}
          onRemove={() => change(drafts.filter((_, j) => j !== i))}
        />
      ))}

      <button type="button" onClick={() => setPicking(true)} className={`${secondaryButton} text-link`}>
        {t('Lägg till övning')}
      </button>

      {error && (
        <p role="alert" className="font-semibold text-plate-red">
          {error === 'invalid' ? t('Fyll i de markerade fälten, eller ta bort setet.') : t('Passet behöver minst ett set.')}
        </p>
      )}
      <button type="button" onClick={save} className={primaryButton}>
        {t('Spara passet')}
      </button>

      {picking && (
        <ExercisePicker
          uid={uid}
          exercises={exercises}
          onClose={() => setPicking(false)}
          onPick={(exercise) => {
            const added = addExercise({ ...workout, exercises: [] }, exercise.id, exercise.kind).exercises
            change([...drafts, ...added.map((e) => prefilled(e, history, exercise.kind))])
            setPicking(false)
          }}
        />
      )}

      {confirmLeave && (
        <Sheet title={t('Lämna utan att spara?')} onClose={() => setConfirmLeave(false)}>
          <p className="text-muted">{t('Det du har fyllt i försvinner.')}</p>
          <button type="button" onClick={() => setConfirmLeave(false)} className={primaryButton}>
            {t('Fortsätt fylla i')}
          </button>
          <button type="button" onClick={onBack} className={`${secondaryButton} text-plate-red`}>
            {t('Lämna')}
          </button>
        </Sheet>
      )}
    </div>
  )
}

type ExerciseCardProps = {
  draft: ExerciseDraft
  exercise: Exercise
  showErrors: boolean
  onChange: (draft: ExerciseDraft) => void
  onRemove: () => void
}

function ExerciseCard({ draft, exercise, showErrors, onChange, onRemove }: ExerciseCardProps) {
  const timed = exercise.kind === 'time'
  const weightLabel = exercise.kind === 'bodyweight' ? t('Extra vikt') : t('Vikt')
  const repsLabel = timed ? t('Sekunder') : 'Reps'
  const columns = timed ? 'grid-cols-[3rem_1fr_2.75rem]' : 'grid-cols-[3rem_1fr_1fr_2.75rem]'
  const changeSet = (index: number, patch: Partial<SetDraft>) =>
    onChange({ ...draft, sets: draft.sets.map((s, i) => (i === index ? { ...s, ...patch } : s)) })

  return (
    <section aria-label={exercise.name} className="flex flex-col gap-2 rounded-2xl bg-surface p-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-2xl leading-tight font-bold">{exercise.name}</h2>
        <button type="button" onClick={onRemove} aria-label={t('Ta bort {name}', { name: exercise.name })} className={`${linkButton} shrink-0 text-sm text-plate-red`}>
          {t('Ta bort')}
        </button>
      </div>

      {draft.sets.length > 0 && (
        <div aria-hidden="true" className={`grid gap-2 text-center text-sm text-muted ${columns}`}>
          <span />
          {!timed && <span>{weightLabel}, kg</span>}
          <span>{repsLabel}</span>
        </div>
      )}
      {draft.sets.map((set, i) => {
        // Warm-ups are not counted, as in the running workout.
        const number = draft.sets.slice(0, i + 1).filter((s) => !s.warmup).length
        const name = set.warmup ? t('Uppv.') : `Set ${number}`
        // Each field is tried with a valid value in the other, so only the wrong one is marked.
        const badWeight = showErrors && readSet({ ...set, reps: '1' }, exercise.kind) === null
        const badReps = showErrors && readSet({ ...set, weight: '0' }, exercise.kind) === null
        const input = (invalid: boolean) =>
          `h-12 w-full min-w-0 rounded-xl bg-bg text-center text-lg font-semibold outline-none focus:ring-2 focus:ring-plate-blue ${invalid ? 'ring-2 ring-plate-red' : ''}`
        return (
          <div key={i} className={`grid items-center gap-2 ${columns}`}>
            <span className="text-sm text-muted">{name}</span>
            {!timed && (
              <input
                inputMode="decimal"
                autoComplete="off"
                value={set.weight}
                aria-label={`${exercise.name}, ${name}, ${weightLabel}`}
                aria-invalid={badWeight}
                // Typing replaces the value from last time, without having to erase it.
                onFocus={(event) => event.currentTarget.select()}
                onChange={(event) => changeSet(i, { weight: event.target.value })}
                className={input(badWeight)}
              />
            )}
            <input
              inputMode="numeric"
              autoComplete="off"
              value={set.reps}
              aria-label={`${exercise.name}, ${name}, ${repsLabel}`}
              aria-invalid={badReps}
              onFocus={(event) => event.currentTarget.select()}
              onChange={(event) => changeSet(i, { reps: event.target.value })}
              className={input(badReps)}
            />
            <button
              type="button"
              onClick={() => onChange({ ...draft, sets: draft.sets.filter((_, j) => j !== i) })}
              aria-label={t('Ta bort {name}', { name: `${exercise.name}, ${name}` })}
              className="flex size-11 items-center justify-center text-muted"
            >
              <CloseIcon className="size-4.5" />
            </button>
          </div>
        )
      })}
      <button type="button" onClick={() => onChange(withExtraSet(draft))} className={`${linkButton} justify-center`}>
        {t('Lägg till set')}
      </button>
    </section>
  )
}
