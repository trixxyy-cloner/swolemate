import { useMemo, useState } from 'react'
import { useBack } from '../../hooks/useBack.ts'
import { MUSCLES, searchExercises, type Exercise, type Muscle } from '../../lib/exercises.ts'
import { locale, t } from '../../lib/i18n.ts'
import { CloseIcon } from '../icons.tsx'
import { CustomExerciseForm } from './CustomExerciseForm.tsx'
import { GuideButton } from './GuideButton.tsx'

type ExercisePickerProps = {
  uid: string
  exercises: Exercise[]
  onPick: (exercise: Exercise) => void
  onClose: () => void
}

/** Full-screen list to pick an exercise from: search, filter by muscle, or make your own. */
export function ExercisePicker({ uid, exercises, onPick, onClose }: ExercisePickerProps) {
  const [query, setQuery] = useState('')
  const [muscle, setMuscle] = useState<Muscle | null>(null)
  const [creating, setCreating] = useState(false)
  useBack(onClose)
  useBack(() => setCreating(false), creating)
  const results = useMemo(() => searchExercises(exercises, query, muscle), [exercises, query, muscle])

  const chip = (active: boolean) =>
    `flex h-10 shrink-0 items-center rounded-full px-4 text-sm font-semibold ${active ? 'bg-ink text-bg' : 'bg-surface'}`

  return (
    <div className="animate-screen fixed inset-0 z-30 overflow-y-auto bg-bg">
      <div className="mx-auto flex max-w-md flex-col gap-3 px-5 pt-[calc(1rem+env(safe-area-inset-top))] pb-10">
        <div className="flex items-center justify-between">
          <h1 className="font-display text-3xl font-extrabold">{creating ? t('Egen övning') : t('Välj övning')}</h1>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('Stäng')}
            className="flex size-11 items-center justify-center rounded-full bg-surface"
          >
            <CloseIcon />
          </button>
        </div>

        {creating ? (
          <CustomExerciseForm
            uid={uid}
            initialName={query}
            onCreated={onPick}
            onCancel={() => setCreating(false)}
          />
        ) : (
          <>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t('Sök övning')}
              aria-label={t('Sök övning')}
              autoFocus
              className="h-12 rounded-2xl bg-surface px-4 text-base outline-none focus:ring-2 focus:ring-plate-blue"
            />
            <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1">
              <button type="button" onClick={() => setMuscle(null)} aria-pressed={muscle === null} className={chip(muscle === null)}>
                {t('Alla')}
              </button>
              {MUSCLES.map((m) => (
                <button key={m} type="button" onClick={() => setMuscle(m)} aria-pressed={muscle === m} className={chip(muscle === m)}>
                  {t(m)}
                </button>
              ))}
            </div>

            <ul className="flex flex-col rounded-2xl bg-surface">
              {results.map((exercise) => (
                <li key={exercise.id} className="flex items-center border-b border-line last:border-b-0">
                  <button
                    type="button"
                    onClick={() => onPick(exercise)}
                    className="flex min-h-14 grow flex-col items-start justify-center px-4 py-2 text-left"
                  >
                    <span className="font-semibold">{exercise.name}</span>
                    <span className="text-sm text-muted">
                      {t(exercise.muscle)}, {t(exercise.equipment).toLocaleLowerCase(locale())}
                      {exercise.custom && t(', egen')}
                    </span>
                  </button>
                  <GuideButton exercise={exercise} compact />
                </li>
              ))}
              {results.length === 0 && <li className="px-4 py-4 text-muted">{t('Ingen övning heter så.')}</li>}
            </ul>

            <button type="button" onClick={() => setCreating(true)} className="h-12 rounded-2xl bg-surface font-semibold text-link">
              {t('Skapa egen övning')}
            </button>
          </>
        )}
      </div>
    </div>
  )
}
