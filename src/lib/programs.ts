import type { Program } from '../data/programs.ts'
import { t } from './i18n.ts'
import type { Template } from './templates.ts'

/** The program's two workouts as ordinary routines, which can then be changed like any other. */
export function programTemplates(program: Program, now: number): Template[] {
  return (['a', 'b'] as const).map((part, i) => ({
    id: `program-${program.id}-${part}`,
    name: `${t(program.name)} ${part.toUpperCase()}`,
    restSeconds: program.restSeconds,
    // A comes first among routines never done.
    createdAt: now + i,
    exercises: program[part].map(([exerciseId, sets, reps]) => ({ exerciseId, sets, reps, supersetGroup: null })),
  }))
}

/** What adding the program would make; a routine the person already has, and may have changed, is left alone. */
export function missingTemplates(program: Program, templates: Template[], now: number): Template[] {
  return programTemplates(program, now).filter((made) => !templates.some((own) => own.id === made.id))
}
