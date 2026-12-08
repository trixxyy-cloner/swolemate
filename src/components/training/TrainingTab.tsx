import { useEffect, useState } from 'react'
import { useBack } from '../../hooks/useBack.ts'
import { useNow } from '../../hooks/useNow.ts'
import { useScreenScroll } from '../../hooks/useScreenScroll.ts'
import { useTraining } from '../../hooks/useTraining.ts'
import { t } from '../../lib/i18n.ts'
import { newTemplate, type Template } from '../../lib/templates.ts'
import { newId } from '../../lib/store.ts'
import { deleteWorkout, saveTemplate, saveWorkout } from '../../lib/trainingStore.ts'
import { startWorkout, type Workout } from '../../lib/workout.ts'
import { Loader } from '../Loader.tsx'
import { ActiveWorkout } from './ActiveWorkout.tsx'
import { TemplateEditor } from './TemplateEditor.tsx'
import { TrainingHome } from './TrainingHome.tsx'
import { ExerciseProgress } from './ExerciseProgress.tsx'
import { WorkoutDetail } from './WorkoutDetail.tsx'
import { Sheet, primaryButton, secondaryButton } from './ui.tsx'

type View =
  | { kind: 'home' }
  | { kind: 'template'; id: string }
  | { kind: 'workout' }
  | { kind: 'history'; id: string }
  // back: where the progress screen returns to.
  | { kind: 'exercise'; id: string; back: { kind: 'home' } | { kind: 'history'; id: string } }

type TrainingTabProps = {
  uid: string
  /** After a refresh in a running workout. */
  startInWorkout: boolean
  /** True while a workout fills the screen, so the app can hide the bottom menu. */
  onImmersiveChange: (immersive: boolean) => void
}

export function TrainingTab({ uid, startInWorkout, onImmersiveChange }: TrainingTabProps) {
  const training = useTraining(uid)
  const now = useNow(60_000)
  const [view, setView] = useState<View>({ kind: startInWorkout ? 'workout' : 'home' })
  // The template someone tried to start while another workout was running (null = empty workout).
  const [pendingStart, setPendingStart] = useState<{ template: Template | null } | null>(null)
  // A workout just started is used at once instead of waiting for Firestore's snapshot: a second tap on
  // "Starta pass" then sees it and cannot start a duplicate.
  const [started, setStarted] = useState<Workout | null>(null)
  const active = started ?? training.active
  const home = () => {
    setStarted(null)
    setView({ kind: 'home' })
  }

  // Leaving a running workout only goes to the start screen; it goes on until it is finished there.
  useBack(home, view.kind !== 'home')
  // Progress opened from a workout lies one step further in, on top of that workout.
  const fromWorkout = view.kind === 'exercise' && view.back.kind === 'history' ? view.back : null
  useBack(() => fromWorkout && setView(fromWorkout), fromWorkout !== null)
  useScreenScroll('id' in view ? `${view.kind}-${view.id}` : view.kind)

  const immersive = view.kind === 'workout' && active !== null
  useEffect(() => {
    // Until the workouts are here, a refreshed workout only looks as if it were gone.
    if (!training.loading) onImmersiveChange(immersive)
  }, [training.loading, immersive, onImmersiveChange])

  function begin(template: Template | null) {
    const workout = startWorkout(newId(uid, 'workouts'), template, Date.now())
    saveWorkout(uid, workout)
    setStarted(workout)
    setView({ kind: 'workout' })
  }

  function start(template: Template | null) {
    if (active) setPendingStart({ template })
    else begin(template)
  }

  function createTemplate() {
    const template = newTemplate(newId(uid, 'templates'), Date.now())
    saveTemplate(uid, template)
    setView({ kind: 'template', id: template.id })
  }

  if (training.loading) return <Loader />

  return (
    <>
      {renderView()}
      {pendingStart && active && (
        <Sheet title={t('Du har redan ett pass igång')} onClose={() => setPendingStart(null)}>
          <p className="text-muted">{t('{name} är inte avslutat.', { name: active.name })}</p>
          <button
            type="button"
            onClick={() => {
              setPendingStart(null)
              setView({ kind: 'workout' })
            }}
            className={primaryButton}
          >
            {t('Fortsätt det passet')}
          </button>
          <button
            type="button"
            onClick={() => {
              deleteWorkout(uid, active.id)
              begin(pendingStart.template)
              setPendingStart(null)
            }}
            className={`${secondaryButton} text-plate-red`}
          >
            {t('Släng det och starta nytt')}
          </button>
        </Sheet>
      )}
    </>
  )

  function renderView() {
    if (view.kind === 'workout' && active) {
      return (
        <ActiveWorkout
          // A new workout starts with fresh screen state.
          key={active.id}
          uid={uid}
          workout={active}
          exercises={training.exercises}
          history={training.workouts}
          onDone={home}
        />
      )
    }

    if (view.kind === 'template') {
      const template = training.templates.find((t) => t.id === view.id)
      if (template) {
        return (
          <TemplateEditor
            uid={uid}
            template={template}
            exercises={training.exercises}
            onBack={home}
            onStart={start}
            onOpen={(id) => setView({ kind: 'template', id })}
          />
        )
      }
    }

    if (view.kind === 'history') {
      const workout = training.workouts.find((w) => w.id === view.id)
      if (workout) {
        return (
          <WorkoutDetail
            uid={uid}
            workout={workout}
            history={training.workouts}
            exercises={training.exercises}
            now={now}
            onBack={home}
            onOpenExercise={(id) => setView({ kind: 'exercise', id, back: { kind: 'history', id: workout.id } })}
          />
        )
      }
    }

    if (view.kind === 'exercise') {
      const { back } = view
      return (
        <ExerciseProgress
          exerciseId={view.id}
          exercises={training.exercises}
          workouts={training.workouts}
          now={now}
          backLabel={back.kind === 'home' ? t('Träning') : t('Passet')}
          onBack={() => setView(back)}
        />
      )
    }

    return (
      <TrainingHome
        training={training}
        now={now}
        onStart={start}
        onContinue={() => setView({ kind: 'workout' })}
        onOpenTemplate={(id) => setView({ kind: 'template', id })}
        onNewTemplate={createTemplate}
        onOpenWorkout={(id) => setView({ kind: 'history', id })}
        onOpenExercise={(id) => setView({ kind: 'exercise', id, back: { kind: 'home' } })}
      />
    )
  }
}
