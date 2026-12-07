import { useId, useState, type FormEvent } from 'react'
import { EQUIPMENT, MUSCLES, kindForEquipment, type Equipment, type Exercise, type Muscle } from '../../lib/exercises.ts'
import { t } from '../../lib/i18n.ts'
import { newId } from '../../lib/store.ts'
import { saveCustomExercise } from '../../lib/trainingStore.ts'
import { primaryButton, secondaryButton } from './ui.tsx'

type CustomExerciseFormProps = {
  uid: string
  initialName: string
  onCreated: (exercise: Exercise) => void
  onCancel: () => void
}

export function CustomExerciseForm({ uid, initialName, onCreated, onCancel }: CustomExerciseFormProps) {
  const id = useId()
  const [name, setName] = useState(initialName.trim())
  const [muscle, setMuscle] = useState<Muscle>('Bröst')
  const [equipment, setEquipment] = useState<Equipment>('Hantlar')
  const [timed, setTimed] = useState(false)

  function submit(event: FormEvent) {
    event.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return
    const exercise: Exercise = {
      id: newId(uid, 'exercises'),
      name: trimmed,
      muscle,
      equipment,
      kind: timed ? 'time' : kindForEquipment(equipment),
      custom: true,
    }
    saveCustomExercise(uid, exercise)
    onCreated(exercise)
  }

  const field = 'h-12 rounded-2xl bg-surface px-4 text-base outline-none focus:ring-2 focus:ring-plate-blue'

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <label htmlFor={`${id}-name`} className="text-sm font-semibold text-muted">
        {t('Namn')}
      </label>
      <input id={`${id}-name`} value={name} onChange={(e) => setName(e.target.value)} required autoFocus className={field} />

      <label htmlFor={`${id}-muscle`} className="text-sm font-semibold text-muted">
        {t('Muskelgrupp')}
      </label>
      <select id={`${id}-muscle`} value={muscle} onChange={(e) => setMuscle(e.target.value as Muscle)} className={field}>
        {MUSCLES.map((m) => (
          <option key={m} value={m}>
            {t(m)}
          </option>
        ))}
      </select>

      <label htmlFor={`${id}-equipment`} className="text-sm font-semibold text-muted">
        {t('Utrustning')}
      </label>
      <select
        id={`${id}-equipment`}
        value={equipment}
        onChange={(e) => setEquipment(e.target.value as Equipment)}
        className={field}
      >
        {EQUIPMENT.map((eq) => (
          <option key={eq} value={eq}>
            {t(eq)}
          </option>
        ))}
      </select>

      <label className="flex min-h-12 items-center gap-3 rounded-2xl bg-surface px-4">
        <input type="checkbox" checked={timed} onChange={(e) => setTimed(e.target.checked)} className="size-5" />
        {t('Loggas i sekunder (till exempel planka)')}
      </label>

      <button type="submit" disabled={!name.trim()} className={primaryButton}>
        {t('Spara övningen')}
      </button>
      <button type="button" onClick={onCancel} className={secondaryButton}>
        {t('Tillbaka')}
      </button>
    </form>
  )
}
