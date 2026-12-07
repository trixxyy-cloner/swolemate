import { describe, expect, test } from 'vitest'
import { library } from '../data/exercises.ts'
import { findExercise, kindForEquipment, parseCustomExercise, searchExercises, type Exercise } from './exercises.ts'

const LIBRARY = library('sv')

const ex = (name: string, muscle: Exercise['muscle'] = 'Bröst'): Exercise => ({
  id: name,
  name,
  muscle,
  equipment: 'Skivstång',
  kind: 'weight',
  custom: false,
})

describe('library', () => {
  test('covers normal gym training with unique ids', () => {
    expect(LIBRARY.length).toBeGreaterThanOrEqual(80)
    expect(new Set(LIBRARY.map((e) => e.id)).size).toBe(LIBRARY.length)
  })

  test('has the classic lifts', () => {
    const names = LIBRARY.map((e) => e.name)
    for (const name of ['Bänkpress', 'Knäböj', 'Marklyft', 'Militärpress', 'Chins', 'Skivstångsrodd']) {
      expect(names).toContain(name)
    }
  })
})

describe('searchExercises', () => {
  test('matches part of the name, ignoring case', () => {
    expect(searchExercises(LIBRARY, 'BÄNK', null).map((e) => e.name)).toContain('Bänkpress')
  })

  test('filters by muscle group', () => {
    const list = [ex('Bänkpress'), ex('Knäböj', 'Ben')]
    expect(searchExercises(list, '', 'Ben').map((e) => e.name)).toEqual(['Knäböj'])
  })

  test('sorts the Swedish way, with Å Ä Ö after Z', () => {
    const list = [ex('Ölhävning'), ex('Zercherböj'), ex('Axelpress'), ex('Ändringsrodd')]
    expect(searchExercises(list, '', null).map((e) => e.name)).toEqual([
      'Axelpress',
      'Zercherböj',
      'Ändringsrodd',
      'Ölhävning',
    ])
  })
})

describe('findExercise', () => {
  test('finds by id', () => {
    expect(findExercise([ex('Bänkpress')], 'Bänkpress').name).toBe('Bänkpress')
  })

  test('an unknown id becomes "Okänd övning" instead of crashing', () => {
    expect(findExercise([], 'gone').name).toBe('Okänd övning')
    expect(findExercise([], 'gone').id).toBe('gone')
  })
})

describe('parseCustomExercise', () => {
  test('reads a stored own exercise', () => {
    expect(parseCustomExercise('x', { name: 'Landmine press', muscle: 'Axlar', equipment: 'Övrigt', kind: 'weight' })).toEqual({
      id: 'x',
      name: 'Landmine press',
      muscle: 'Axlar',
      equipment: 'Övrigt',
      kind: 'weight',
      custom: true,
    })
  })

  test('bad fields fall back one by one', () => {
    expect(parseCustomExercise('x', { name: 'Grej', muscle: 'Svans', equipment: 7, kind: 'flying' })).toMatchObject({
      muscle: 'Kondition',
      equipment: 'Övrigt',
      kind: 'weight',
    })
  })

  test('without a name it is skipped', () => {
    expect(parseCustomExercise('x', { name: '  ' })).toBeNull()
    expect(parseCustomExercise('x', null)).toBeNull()
  })
})

test('bodyweight equipment logs bodyweight sets', () => {
  expect(kindForEquipment('Kroppsvikt')).toBe('bodyweight')
  expect(kindForEquipment('Hantlar')).toBe('weight')
})
