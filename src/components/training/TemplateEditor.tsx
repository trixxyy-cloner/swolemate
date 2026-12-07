import { useId, useState } from 'react'
import { findExercise, type Exercise } from '../../lib/exercises.ts'
import { t } from '../../lib/i18n.ts'
import {
  REPS_LIMITS,
  REST_LIMITS,
  REST_STEP,
  SETS_LIMITS,
  addTemplateExercise,
  clamp,
  copyTemplate,
  moveExercise,
  removeTemplateExercise,
  toggleTemplateSuperset,
  updateExercise,
  type Template,
} from '../../lib/templates.ts'
import { newId } from '../../lib/store.ts'
import { deleteTemplate, saveTemplate } from '../../lib/trainingStore.ts'
import { ChevronDownIcon, ChevronUpIcon, CloseIcon } from '../icons.tsx'
import { ExercisePicker } from './ExercisePicker.tsx'
import { ScreenHeader, Sheet, SmallStepper, primaryButton, secondaryButton } from './ui.tsx'

type TemplateEditorProps = {
  uid: string
  template: Template
  exercises: Exercise[]
  onBack: () => void
  onStart: (template: Template) => void
  onOpen: (id: string) => void
}

/** Every change is saved at once, so there is no save button to forget. */
export function TemplateEditor({ uid, template, exercises, onBack, onStart, onOpen }: TemplateEditorProps) {
  const nameId = useId()
  const [nameDraft, setNameDraft] = useState<string | null>(null)
  const [picking, setPicking] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const save = (next: Template) => saveTemplate(uid, next)

  function commitName() {
    if (nameDraft === null) return
    const name = nameDraft.trim()
    if (name && name !== template.name) save({ ...template, name })
    setNameDraft(null)
  }

  function copy() {
    const duplicate = copyTemplate(template, newId(uid, 'templates'), Date.now())
    save(duplicate)
    onOpen(duplicate.id)
  }

  function remove() {
    deleteTemplate(uid, template.id)
    onBack()
  }

  const iconButton = 'flex size-11 items-center justify-center rounded-lg bg-bg disabled:opacity-30'

  return (
    <div className="flex flex-col gap-4">
      <ScreenHeader title={t('Träning')} onBack={onBack} />

      <div className="flex flex-col gap-1">
        <label htmlFor={nameId} className="text-sm font-semibold text-muted">
          {t('Namn på schemat')}
        </label>
        <input
          id={nameId}
          value={nameDraft ?? template.name}
          onChange={(event) => setNameDraft(event.target.value)}
          onBlur={commitName}
          onKeyDown={(event) => {
            if (event.key === 'Enter') event.currentTarget.blur()
          }}
          enterKeyHint="done"
          className="h-14 rounded-2xl bg-surface px-4 font-display text-3xl font-extrabold outline-none focus:ring-2 focus:ring-plate-blue"
        />
      </div>

      <div className="flex min-h-14 items-center justify-between rounded-2xl bg-surface px-4">
        <span>{t('Vila mellan set')}</span>
        <SmallStepper
          label={t('vila')}
          value={template.restSeconds}
          unit="s"
          step={REST_STEP}
          onChange={(restSeconds) => save({ ...template, restSeconds: clamp(restSeconds, REST_LIMITS) })}
        />
      </div>

      <ol className="flex flex-col gap-2">
        {template.exercises.map((item, index) => {
          const exercise = findExercise(exercises, item.exerciseId)
          const last = index === template.exercises.length - 1
          const joined = item.supersetGroup !== null && template.exercises[index + 1]?.supersetGroup === item.supersetGroup
          return (
            <li
              key={`${item.exerciseId}-${index}`}
              className={`flex flex-col gap-2 rounded-2xl bg-surface p-3 ${item.supersetGroup !== null ? 'border-l-4 border-plate-yellow' : ''}`}
            >
              <div className="flex items-center gap-2">
                <p className="grow font-semibold">{exercise.name}</p>
                <button
                  type="button"
                  onClick={() => save(moveExercise(template, index, index - 1))}
                  disabled={index === 0}
                  aria-label={t('Flytta upp {name}', { name: exercise.name })}
                  className={iconButton}
                >
                  <ChevronUpIcon className="size-5" />
                </button>
                <button
                  type="button"
                  onClick={() => save(moveExercise(template, index, index + 1))}
                  disabled={last}
                  aria-label={t('Flytta ner {name}', { name: exercise.name })}
                  className={iconButton}
                >
                  <ChevronDownIcon className="size-5" />
                </button>
                <button
                  type="button"
                  onClick={() => save(removeTemplateExercise(template, index))}
                  aria-label={t('Ta bort {name}', { name: exercise.name })}
                  className={iconButton}
                >
                  <CloseIcon className="size-5" />
                </button>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <SmallStepper
                  label={t('antal set')}
                  value={item.sets}
                  unit={t('set')}
                  step={1}
                  onChange={(sets) => save(updateExercise(template, index, { sets: clamp(sets, SETS_LIMITS) }))}
                />
                <SmallStepper
                  label={exercise.kind === 'time' ? t('sekunder') : 'reps'}
                  value={item.reps}
                  unit={exercise.kind === 'time' ? 's' : 'reps'}
                  step={exercise.kind === 'time' ? 5 : 1}
                  onChange={(reps) => save(updateExercise(template, index, { reps: clamp(reps, REPS_LIMITS) }))}
                />
              </div>
              {!last && (
                <button
                  type="button"
                  onClick={() => save(toggleTemplateSuperset(template, index))}
                  aria-pressed={joined}
                  className={`flex min-h-11 items-center justify-center rounded-lg text-sm font-semibold ${joined ? 'bg-plate-yellow text-plate-black' : 'bg-bg'}`}
                >
                  {joined ? t('Superset med nästa') : t('Gör superset med nästa')}
                </button>
              )}
            </li>
          )
        })}
      </ol>

      <button type="button" onClick={() => setPicking(true)} className={`${secondaryButton} text-link`}>
        {t('Lägg till övning')}
      </button>

      <button
        type="button"
        onClick={() => onStart(template)}
        disabled={template.exercises.length === 0}
        className={primaryButton}
      >
        {t('Starta pass')}
      </button>
      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={copy} className={secondaryButton}>
          {t('Kopiera schemat')}
        </button>
        <button type="button" onClick={() => setConfirmDelete(true)} className={`${secondaryButton} text-plate-red`}>
          {t('Ta bort schemat')}
        </button>
      </div>

      {picking && (
        <ExercisePicker
          uid={uid}
          exercises={exercises}
          onClose={() => setPicking(false)}
          onPick={(exercise) => {
            save(addTemplateExercise(template, exercise.id, exercise.kind))
            setPicking(false)
          }}
        />
      )}

      {confirmDelete && (
        <Sheet title={t('Ta bort {name}?', { name: template.name })} onClose={() => setConfirmDelete(false)}>
          <p className="text-muted">{t('Passen du redan har loggat från schemat ligger kvar.')}</p>
          <button type="button" onClick={remove} className={`${primaryButton} bg-plate-red`}>
            {t('Ta bort schemat')}
          </button>
          <button type="button" onClick={() => setConfirmDelete(false)} className={secondaryButton}>
            {t('Behåll det')}
          </button>
        </Sheet>
      )}
    </div>
  )
}
