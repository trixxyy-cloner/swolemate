import { t } from './i18n.ts'
export const MUSCLES = ['Bröst', 'Rygg', 'Axlar', 'Ben', 'Biceps', 'Triceps', 'Mage', 'Kondition'] as const
export type Muscle = (typeof MUSCLES)[number]

export const EQUIPMENT = ['Skivstång', 'Hantlar', 'Kabel', 'Maskin', 'Kroppsvikt', 'Kettlebell', 'Övrigt'] as const
export type Equipment = (typeof EQUIPMENT)[number]

/** weight: kg × reps. bodyweight: extra kg × reps. time: seconds (stored in reps). */
export type ExerciseKind = 'weight' | 'bodyweight' | 'time'
const KINDS: readonly ExerciseKind[] = ['weight', 'bodyweight', 'time']

export type Exercise = {
  id: string
  name: string
  muscle: Muscle
  equipment: Equipment
  kind: ExerciseKind
  /** Made by the person, stored in Firestore; the rest ships with the app. */
  custom: boolean
}

function isOneOf<T extends string>(list: readonly T[], value: unknown): value is T {
  return typeof value === 'string' && (list as readonly string[]).includes(value)
}

export function searchExercises(list: Exercise[], query: string, muscle: Muscle | null): Exercise[] {
  const needle = query.trim().toLocaleLowerCase('sv')
  return list
    .filter((e) => (muscle === null || e.muscle === muscle) && e.name.toLocaleLowerCase('sv').includes(needle))
    .sort((a, b) => a.name.localeCompare(b.name, 'sv'))
}

/** Old workouts may point at an exercise that no longer exists; they still show, with a stand-in name. */
export function findExercise(list: Exercise[], id: string): Exercise {
  return (
    list.find((e) => e.id === id) ?? {
      id,
      name: t('Okänd övning'),
      muscle: 'Kondition',
      equipment: 'Övrigt',
      kind: 'weight',
      custom: false,
    }
  )
}

export function parseCustomExercise(id: string, data: unknown): Exercise | null {
  if (typeof data !== 'object' || data === null) return null
  const raw = data as Record<string, unknown>
  const name = typeof raw.name === 'string' ? raw.name.trim() : ''
  if (name === '') return null
  return {
    id,
    name,
    muscle: isOneOf(MUSCLES, raw.muscle) ? raw.muscle : 'Kondition',
    equipment: isOneOf(EQUIPMENT, raw.equipment) ? raw.equipment : 'Övrigt',
    kind: isOneOf(KINDS, raw.kind) ? raw.kind : 'weight',
    custom: true,
  }
}

export function kindForEquipment(equipment: Equipment): ExerciseKind {
  return equipment === 'Kroppsvikt' ? 'bodyweight' : 'weight'
}
