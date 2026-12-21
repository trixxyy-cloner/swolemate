import { useRef, useState } from 'react'
import { useNow } from '../../hooks/useNow.ts'
import { useRestTimer } from '../../hooks/useRestTimer.ts'
import { useWakeLock } from '../../hooks/useWakeLock.ts'
import { findExercise, type Exercise } from '../../lib/exercises.ts'
import { t } from '../../lib/i18n.ts'
import { saveProfile, type Profile } from '../../lib/profile.ts'
import { deleteWorkout, saveWorkout } from '../../lib/trainingStore.ts'
import { DEFAULT_WEIGHT_STEP } from '../../lib/weightStep.ts'
import {
  addExercise,
  formatClock,
  formatKg,
  formatSets,
  lastTime,
  startingValues,
  toggleWorkoutSuperset,
  workingSets,
  type Workout,
  type WorkoutExercise,
} from '../../lib/workout.ts'
import {
  goToExercise,
  lastSetTarget,
  logInSession,
  openSession,
  removeExerciseInSession,
  rpeInSession,
  undoInSession,
  type Session,
} from '../../lib/workoutSession.ts'
import { progressionSuggestion } from '../../lib/progress.ts'
import { CheckIcon, TrophyIcon } from '../icons.tsx'
import { ExercisePicker } from './ExercisePicker.tsx'
import { GuideButton } from './GuideButton.tsx'
import { PlateBar } from './PlateBar.tsx'
import { RestScreen } from './RestScreen.tsx'
import { StepPicker, WeightStepper } from './WeightStepper.tsx'
import { Sheet, Stepper, linkButton, primaryButton, secondaryButton } from './ui.tsx'

type ActiveWorkoutProps = {
  uid: string
  workout: Workout
  exercises: Exercise[]
  /** Finished workouts, for "Förra gången". */
  history: Workout[]
  restTimer: boolean
  weightSteps: Profile['weightSteps']
  onDone: () => void
}

const RPE_CHOICES = [6, 7, 8, 9, 10]

const hasSetsLeft = (e: WorkoutExercise) => workingSets(e).length < e.plannedSets

/** The next exercise after `index` that still has planned sets, going round; null when all are done. */
function nextWithSetsLeft(workout: Workout, index: number): number | null {
  const n = workout.exercises.length
  for (let step = 1; step < n; step++) {
    const i = (index + step) % n
    if (hasSetsLeft(workout.exercises[i]!)) return i
  }
  return null
}

export function ActiveWorkout({ uid, workout: initial, exercises, history, restTimer, weightSteps, onDone }: ActiveWorkoutProps) {
  // The screen owns the running workout. Every change builds on the newest version kept here, not on
  // the Firestore snapshot, which can lag behind fast taps on a slow phone and would drop a set.
  const [session, setSession] = useState(() => openSession(initial))
  const latest = useRef(session)
  // null = follow the suggested values; set once the person touches a stepper.
  const [draft, setDraft] = useState<{ weight: number; reps: number } | null>(null)
  const [warmup, setWarmup] = useState(false)
  const [panel, setPanel] = useState<'none' | 'exercises' | 'finish' | 'picker'>('none')
  // True when the person left the rest screen to change the next set; the rest goes on in a small bar.
  const [peek, setPeek] = useState(false)
  const rest = useRestTimer(initial.id)
  const now = useNow(30_000)
  useWakeLock()

  const { workout, index } = session
  const current = workout.exercises[index]
  const minutes = Math.max(0, Math.floor((now - workout.startedAt) / 60_000))

  function commit(next: Session, persist = true) {
    latest.current = next
    setSession(next)
    if (persist) saveWorkout(uid, next.workout)
  }

  function resetInputs() {
    setDraft(null)
    setWarmup(false)
  }

  function goTo(i: number) {
    commit(goToExercise(latest.current, i), false)
    resetInputs()
  }

  function finish() {
    rest.skip()
    saveWorkout(uid, { ...latest.current.workout, finishedAt: Date.now() })
    onDone()
  }

  function discard() {
    rest.skip()
    deleteWorkout(uid, workout.id)
    onDone()
  }

  const header = (
    <div className="flex items-center justify-between gap-2">
      <button type="button" onClick={() => setPanel('finish')} className={linkButton}>
        {t('Avsluta')}
      </button>
      <p className="truncate text-muted">
        {workout.name}, {minutes} min
      </p>
      <button type="button" onClick={() => setPanel('exercises')} className="flex min-h-11 items-center font-semibold">
        {workout.exercises.length === 0 ? t('Övningar') : t('{n} av {total}', { n: index + 1, total: workout.exercises.length })}
      </button>
    </div>
  )

  const panels = (
    <>
      {panel === 'picker' && (
        <ExercisePicker
          uid={uid}
          exercises={exercises}
          onClose={() => setPanel('none')}
          onPick={(exercise) => {
            const { workout: before } = latest.current
            const added = addExercise(before, exercise.id, exercise.kind)
            commit(goToExercise({ ...latest.current, workout: added }, added.exercises.length - 1))
            resetInputs()
            setPanel('none')
          }}
        />
      )}

      {panel === 'exercises' && (
        <Sheet title={t('Övningar i passet')} onClose={() => setPanel('none')}>
          <ol className="flex flex-col gap-2">
            {workout.exercises.map((item, i) => {
              const exercise = findExercise(exercises, item.exerciseId)
              const last = i === workout.exercises.length - 1
              const joined = item.supersetGroup !== null && workout.exercises[i + 1]?.supersetGroup === item.supersetGroup
              return (
                <li
                  key={`${item.exerciseId}-${i}`}
                  className={`flex flex-col gap-1 rounded-2xl bg-surface p-2 ${item.supersetGroup !== null ? 'border-l-4 border-plate-yellow' : ''}`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      goTo(i)
                      setPanel('none')
                    }}
                    aria-current={i === index ? 'step' : undefined}
                    className="flex min-h-12 items-center justify-between gap-2 px-2 text-left"
                  >
                    <span className={i === index ? 'font-bold' : 'font-semibold'}>{exercise.name}</span>
                    <span className="shrink-0 text-sm text-muted">
                      {t('{n} av {total} set', { n: workingSets(item).length, total: item.plannedSets })}
                    </span>
                  </button>
                  <div className="flex gap-2">
                    {!last && (
                      <button
                        type="button"
                        onClick={() => commit({ ...latest.current, workout: toggleWorkoutSuperset(latest.current.workout, i) })}
                        aria-pressed={joined}
                        className={`flex min-h-11 grow items-center justify-center rounded-lg text-sm font-semibold ${joined ? 'bg-plate-yellow text-plate-black' : 'bg-bg'}`}
                      >
                        {joined ? t('Superset med nästa') : t('Gör superset med nästa')}
                      </button>
                    )}
                    {item.sets.length === 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          commit(removeExerciseInSession(latest.current, i))
                          setDraft(null)
                        }}
                        className="flex min-h-11 grow items-center justify-center rounded-lg bg-bg text-sm font-semibold text-plate-red"
                      >
                        {t('Ta bort')}
                      </button>
                    )}
                  </div>
                </li>
              )
            })}
          </ol>
          <button type="button" onClick={() => setPanel('picker')} className={`${secondaryButton} text-link`}>
            {t('Lägg till övning')}
          </button>
        </Sheet>
      )}

      {panel === 'finish' && (
        <Sheet title={t('Avsluta passet?')} onClose={() => setPanel('none')}>
          {workout.exercises.some((e) => e.sets.length > 0) ? (
            <button type="button" onClick={finish} className={primaryButton}>
              {t('Spara passet')}
            </button>
          ) : (
            <p className="text-muted">{t('Du har inte loggat några set, så det finns inget att spara.')}</p>
          )}
          <button type="button" onClick={discard} className={`${secondaryButton} text-plate-red`}>
            {t('Släng passet')}
          </button>
          <button type="button" onClick={() => setPanel('none')} className={secondaryButton}>
            {t('Fortsätt träna')}
          </button>
        </Sheet>
      )}
    </>
  )

  if (!current) {
    return (
      <div className="flex flex-col gap-4">
        {header}
        <h1 className="text-[32px] leading-tight font-bold tracking-tight">{workout.name}</h1>
        <p className="text-muted">{t('Lägg till övningarna allteftersom du kör dem.')}</p>
        <button type="button" onClick={() => setPanel('picker')} className={primaryButton}>
          {t('Lägg till övning')}
        </button>
        {panels}
      </div>
    )
  }

  const exercise = findExercise(exercises, current.exerciseId)
  const last = lastTime(history, current.exerciseId, workout.id)
  const { exerciseId } = current
  const weightStep = weightSteps[exerciseId] ?? DEFAULT_WEIGHT_STEP
  const suggested = exercise.kind === 'weight' ? progressionSuggestion(history, exerciseId, workout.id, weightStep) : null
  const values = draft ?? startingValues(current, last, exercise.kind, suggested)
  const working = workingSets(current)
  const done = !hasSetsLeft(current)
  const timed = exercise.kind === 'time'
  const repStep = timed ? 5 : 1
  // In a superset the set just logged belongs to the exercise the screen jumped away from.
  const target = lastSetTarget(session)
  const targetExercise = workout.exercises[target]
  const targetName = target === index ? null : findExercise(exercises, targetExercise?.exerciseId ?? '').name
  const lastSet = targetExercise?.sets.at(-1)
  const following = nextWithSetsLeft(workout, index)

  function log() {
    const set = { weight: timed ? 0 : values.weight, reps: values.reps, rpe: null, warmup }
    const { session: next, rest: shouldRest } = logInSession(latest.current, set)
    commit(next)
    if (shouldRest && restTimer) rest.start(next.workout.restSeconds)
    setPeek(false)
    resetInputs()
  }

  function undo() {
    rest.skip()
    commit(undoInSession(latest.current))
    resetInputs()
  }

  const change = (patch: Partial<typeof values>) => setDraft({ ...values, ...patch })
  const setLabel = (n: number) => (timed ? `${n} s` : exercise.kind === 'bodyweight' && values.weight === 0 ? `${n} reps` : `${formatKg(values.weight)} kg × ${n}`)

  // Warm-ups are not counted, so the working sets are numbered 1, 2, 3 around them.
  const setNumbers = current.sets.map((_, i) => current.sets.slice(0, i + 1).filter((s) => !s.warmup).length)

  if (rest.resting && !peek) {
    const followingExercise = following === null ? null : findExercise(exercises, workout.exercises[following]?.exerciseId ?? '')
    return (
      <div className="flex flex-col gap-3.5">
        {header}
        <RestScreen
          remaining={rest.remaining}
          total={rest.total}
          nextTitle={
            !done
              ? t('{name}, set {n}', { name: exercise.name, n: working.length + 1 })
              : followingExercise
                ? followingExercise.name
                : t('Avsluta passet')
          }
          nextDetail={!done ? setLabel(values.reps) : ''}
          onExtend={() => rest.extend(30)}
          onSkip={rest.skip}
          onChange={() => setPeek(true)}
        />
        {panels}
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3.5">
      {header}

      <div className="flex flex-col gap-0.5">
        <div className="flex items-start justify-between gap-3">
          <h1 className="text-[32px] leading-tight font-bold tracking-tight">{exercise.name}</h1>
          <GuideButton exercise={exercise} />
        </div>
        <p className="text-muted">{last ? t('Förra gången: {sets}', { sets: formatSets(last, exercise.kind) }) : t('Första gången, välj en vikt du klarar med god form.')}</p>
        {suggested !== null && workingSets(current).length === 0 && (
          <p className="flex items-center gap-1.5 font-semibold">
            <TrophyIcon className="size-4.5 shrink-0 text-link" />
            {t('Alla reps två pass i rad. Dags för +{kg} kg.', { kg: formatKg(weightStep) })}
          </p>
        )}
      </div>

      {exercise.equipment === 'Skivstång' && exercise.kind === 'weight' && <PlateBar weight={values.weight} />}

      <div className={`grid gap-2.5 ${timed ? 'grid-cols-1' : 'grid-cols-2'}`}>
        {!timed && (
          <WeightStepper
            label={exercise.kind === 'bodyweight' ? t('Extra vikt, kg') : t('Vikt, kg')}
            value={values.weight}
            step={weightStep}
            onChange={(weight) => change({ weight })}
          />
        )}
        <Stepper
          label={timed ? t('Sekunder') : 'Reps'}
          value={String(values.reps)}
          onDown={() => change({ reps: Math.max(1, values.reps - repStep) })}
          onUp={() => change({ reps: values.reps + repStep })}
          downLabel={timed ? t('Minska sekunder') : t('Minska reps')}
          upLabel={timed ? t('Öka sekunder') : t('Öka reps')}
        />
      </div>
      {!timed && <StepPicker value={weightStep} onChange={(step) => saveProfile(uid, { weightSteps: { [exerciseId]: step } })} />}

      <ol className="flex flex-col overflow-hidden rounded-2xl bg-surface">
        {current.sets.map((s, i) => {
          return (
            <li key={i} className="flex h-11.5 items-center gap-3 border-b border-line px-4 last:border-b-0">
              <span className="w-12 text-sm text-muted">{s.warmup ? t('Uppv.') : `Set ${setNumbers[i]}`}</span>
              <span className="grow text-lg font-semibold">
                {formatSets([s], exercise.kind)}
                {s.rpe !== null && <span className="text-sm font-medium text-muted"> RPE {s.rpe}</span>}
              </span>
              <CheckIcon className="size-5.5 text-link" />
            </li>
          )
        })}
        {!done && (
          <li className="flex h-11.5 items-center gap-3 border-b border-line bg-current-set px-4 last:border-b-0">
            <span className="w-12 text-sm text-muted">{warmup ? t('Uppv.') : `Set ${working.length + 1}`}</span>
            <span className="grow text-lg font-semibold">{setLabel(values.reps)}</span>
          </li>
        )}
        {Array.from({ length: Math.max(0, current.plannedSets - working.length - 1) }, (_, i) => (
          <li key={`planned-${i}`} className="flex h-11.5 items-center gap-3 border-b border-line px-4 text-muted last:border-b-0">
            <span className="w-12 text-sm">Set {working.length + 2 + i}</span>
            <span className="grow">
              {t('Planerat')}: {current.plannedReps} {timed ? 's' : 'reps'}
            </span>
          </li>
        ))}
      </ol>

      {lastSet && !lastSet.warmup && (
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm text-muted">{targetName ? t('Hur tungt var {name}? (RPE)', { name: targetName }) : t('Hur tungt? (RPE)')}</span>
          <div className="flex gap-1.5">
            {RPE_CHOICES.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => commit(rpeInSession(latest.current, lastSet.rpe === n ? null : n))}
                aria-pressed={lastSet.rpe === n}
                aria-label={`RPE ${n}`}
                className={`flex size-11 items-center justify-center rounded-lg font-semibold ${lastSet.rpe === n ? 'bg-ink text-bg' : 'bg-surface'}`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex items-center justify-between">
        <label className="flex min-h-11 items-center gap-2.5">
          <input type="checkbox" checked={warmup} onChange={(event) => setWarmup(event.target.checked)} className="size-5" />
          {t('Uppvärmningsset')}
        </label>
        {lastSet && (
          <button type="button" onClick={undo} className={linkButton}>
            {targetName ? t('Ångra set i {name}', { name: targetName }) : t('Ångra senaste set')}
          </button>
        )}
      </div>

      <div className="sticky bottom-0 -mx-5 flex flex-col gap-2.5 bg-bg px-5 pt-2 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
        {rest.resting && (
          <div className="flex items-center justify-between rounded-3xl bg-surface py-2.5 pr-2.5 pl-5">
            <div className="flex flex-col">
              <span className="text-sm text-muted">{t('Vila')}</span>
              <span role="timer" className="text-[26px] leading-none font-extrabold text-link">
                {formatClock(rest.remaining)}
              </span>
            </div>
            <button type="button" onClick={rest.skip} className="h-12 rounded-full bg-raised px-5 font-semibold">
              {t('Hoppa över')}
            </button>
          </div>
        )}

        {done && !warmup ? (
          <>
            <button
              type="button"
              onClick={() => (following === null ? setPanel('finish') : goTo(following))}
              className={primaryButton}
            >
              {following === null ? t('Avsluta passet') : t('Nästa övning')}
            </button>
            <button type="button" onClick={log} className={secondaryButton}>
              {t('Ett set till')}
            </button>
          </>
        ) : (
          <button type="button" onClick={log} className={`${primaryButton} h-16`}>
            {warmup ? t('Klart, uppvärmning') : t('Klart, set {n}', { n: working.length + 1 })}
          </button>
        )}
      </div>

      {panels}
    </div>
  )
}
