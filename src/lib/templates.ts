import type { ExerciseKind } from './exercises.ts'
import { t } from './i18n.ts'
import { normalizeGroups, toggleSupersetWithNext } from './supersets.ts'

export type TemplateExercise = { exerciseId: string; sets: number; reps: number; supersetGroup: number | null }

export type Template = { id: string; name: string; restSeconds: number; exercises: TemplateExercise[]; createdAt: number }

// reps also holds seconds for timed exercises, hence the high ceiling.
export const SETS_LIMITS = [1, 10] as const
export const REPS_LIMITS = [1, 600] as const
export const REST_LIMITS = [0, 600] as const
export const REST_STEP = 15
export const DEFAULT_REST = 90

type Range = readonly [number, number]

export function clamp(value: number, [min, max]: Range): number {
  return Math.min(max, Math.max(min, value))
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

/** A whole number within the range, or the fallback. */
export function intIn(value: unknown, range: Range, fallback: number): number {
  return Number.isInteger(value) && clamp(value as number, range) === value ? (value as number) : fallback
}

export function groupOf(value: unknown): number | null {
  return Number.isInteger(value) && (value as number) > 0 ? (value as number) : null
}

export function defaultReps(kind: ExerciseKind): number {
  return kind === 'time' ? 60 : 10
}

function parseTemplateExercise(data: unknown): TemplateExercise | null {
  if (!isRecord(data) || typeof data.exerciseId !== 'string') return null
  return {
    exerciseId: data.exerciseId,
    sets: intIn(data.sets, SETS_LIMITS, 3),
    reps: intIn(data.reps, REPS_LIMITS, 10),
    supersetGroup: groupOf(data.supersetGroup),
  }
}

export function parseTemplate(id: string, data: unknown): Template | null {
  if (!isRecord(data)) return null
  const name = typeof data.name === 'string' ? data.name.trim() : ''
  const exercises = Array.isArray(data.exercises) ? data.exercises.map(parseTemplateExercise) : []
  return {
    id,
    name: name || t('Namnlöst schema'),
    restSeconds: intIn(data.restSeconds, REST_LIMITS, DEFAULT_REST),
    exercises: normalizeGroups(exercises.filter((e) => e !== null)),
    createdAt: typeof data.createdAt === 'number' ? data.createdAt : 0,
  }
}

export function newTemplate(id: string, now: number): Template {
  return { id, name: t('Nytt schema'), restSeconds: DEFAULT_REST, exercises: [], createdAt: now }
}

export function copyTemplate(template: Template, id: string, now: number): Template {
  return {
    ...template,
    id,
    name: t('{name} (kopia)', { name: template.name }),
    createdAt: now,
    exercises: template.exercises.map((e) => ({ ...e })),
  }
}

export function moveExercise(template: Template, from: number, to: number): Template {
  const list = template.exercises
  if (from < 0 || to < 0 || from >= list.length || to >= list.length) return template
  const exercises = [...list]
  const [moved] = exercises.splice(from, 1)
  exercises.splice(to, 0, moved!)
  // Moving can tear a superset apart; neighbours that no longer share a group stop being one.
  return { ...template, exercises: normalizeGroups(exercises) }
}

export function updateExercise(template: Template, index: number, patch: { sets?: number; reps?: number }): Template {
  return {
    ...template,
    exercises: template.exercises.map((e, i) =>
      i === index
        ? {
            ...e,
            sets: clamp(patch.sets ?? e.sets, SETS_LIMITS),
            reps: clamp(patch.reps ?? e.reps, REPS_LIMITS),
          }
        : e,
    ),
  }
}

export function addTemplateExercise(template: Template, exerciseId: string, kind: ExerciseKind): Template {
  return {
    ...template,
    exercises: [...template.exercises, { exerciseId, sets: 3, reps: defaultReps(kind), supersetGroup: null }],
  }
}

export function removeTemplateExercise(template: Template, index: number): Template {
  return { ...template, exercises: normalizeGroups(template.exercises.filter((_, i) => i !== index)) }
}

export function toggleTemplateSuperset(template: Template, index: number): Template {
  return { ...template, exercises: toggleSupersetWithNext(template.exercises, index) }
}

type Done = { templateId: string | null; startedAt: number; finishedAt: number | null }

export function lastDone(workouts: Done[], templateId: string): number | null {
  let latest: number | null = null
  for (const w of workouts) {
    if (w.templateId === templateId && w.finishedAt !== null && (latest === null || w.startedAt > latest)) latest = w.startedAt
  }
  return latest
}

/** Suggests the schedule that is most overdue: one never done first, else the one done longest ago. */
export function nextTemplate(templates: Template[], workouts: Done[]): Template | null {
  const ranked = templates
    .map((template) => ({ template, last: lastDone(workouts, template.id) }))
    .sort((a, b) => {
      if (a.last === null || b.last === null) {
        if (a.last === b.last) return a.template.createdAt - b.template.createdAt
        return a.last === null ? -1 : 1
      }
      return a.last - b.last
    })
  return ranked[0]?.template ?? null
}
