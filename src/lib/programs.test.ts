import { describe, expect, test } from 'vitest'
import { library } from '../data/exercises.ts'
import { PROGRAMS } from '../data/programs.ts'
import { missingTemplates, programTemplates } from './programs.ts'
import { nextTemplate, parseTemplate } from './templates.ts'

const exercises = library('sv')
const program = PROGRAMS[0]!

describe('programs', () => {
  test.each(PROGRAMS)('$id only uses exercises that exist', ({ a, b }) => {
    const ids = new Set(exercises.map((e) => e.id))
    expect([...a, ...b].map(([id]) => id).filter((id) => !ids.has(id))).toEqual([])
  })

  test.each(PROGRAMS)('$id trains legs, chest and back in both workouts', ({ a, b }) => {
    for (const part of [a, b]) {
      const muscles = part.map(([id]) => exercises.find((e) => e.id === id)?.muscle)
      expect(muscles).toEqual(expect.arrayContaining(['Ben', 'Bröst', 'Rygg']))
    }
  })

  test.each(PROGRAMS)('$id needs no gym equipment at home', ({ place, a, b }) => {
    if (place === 'gym') return
    const equipment = [...a, ...b].map(([id]) => exercises.find((e) => e.id === id)?.equipment)
    expect(equipment.filter((e) => e !== 'Hantlar' && e !== 'Kroppsvikt')).toEqual([])
  })

  test('become routines that survive being stored, A first', () => {
    const made = programTemplates(program, 1000)
    expect(made.map(({ id, ...data }) => parseTemplate(id, data))).toEqual(made)
    expect(made.map((template) => template.name)).toEqual(['Maskiner A', 'Maskiner B'])
    expect(nextTemplate(made, [])?.name).toBe('Maskiner A')
  })

  test('adding again only makes the routines that are gone', () => {
    const [a, b] = programTemplates(program, 1000)
    expect(missingTemplates(program, [a!, b!], 2000)).toEqual([])
    expect(missingTemplates(program, [a!], 2000).map((template) => template.id)).toEqual([b!.id])
  })
})
