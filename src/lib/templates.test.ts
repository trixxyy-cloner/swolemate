import { describe, expect, test } from 'vitest'
import {
  addTemplateExercise,
  copyTemplate,
  lastDone,
  moveExercise,
  newTemplate,
  nextTemplate,
  parseTemplate,
  removeTemplateExercise,
  updateExercise,
  type Template,
} from './templates.ts'

const base: Template = {
  id: 't1',
  name: 'Push',
  restSeconds: 120,
  createdAt: 1,
  exercises: [
    { exerciseId: 'a', sets: 3, reps: 8, supersetGroup: null },
    { exerciseId: 'b', sets: 4, reps: 12, supersetGroup: null },
  ],
}

const done = (templateId: string, startedAt: number) => ({ templateId, startedAt, finishedAt: startedAt + 1 })

describe('parseTemplate', () => {
  test('reads a stored template', () => {
    const { id: _id, ...stored } = base
    expect(parseTemplate('t1', stored)).toEqual(base)
  })

  test('bad fields fall back one by one and bad exercises are dropped', () => {
    expect(
      parseTemplate('t', { name: '', restSeconds: -5, exercises: [{ exerciseId: 'a', sets: 99, reps: 'x' }, { sets: 3 }] }),
    ).toEqual({
      id: 't',
      name: 'Namnlöst schema',
      restSeconds: 90,
      createdAt: 0,
      exercises: [{ exerciseId: 'a', sets: 3, reps: 10, supersetGroup: null }],
    })
  })

  test('something that is not a template is skipped', () => {
    expect(parseTemplate('t', 'nope')).toBeNull()
  })
})

test('a new template is empty with 90 s rest', () => {
  expect(newTemplate('n', 5)).toEqual({ id: 'n', name: 'Nytt schema', restSeconds: 90, createdAt: 5, exercises: [] })
})

test('a copy is its own template', () => {
  const copy = copyTemplate(base, 'c', 9)
  expect(copy).toMatchObject({ id: 'c', name: 'Push (kopia)', createdAt: 9, restSeconds: 120 })
  copy.exercises[0]!.sets = 7
  expect(base.exercises[0]!.sets).toBe(3)
})

test('moves an exercise and ignores moves off the list', () => {
  expect(moveExercise(base, 0, 1).exercises.map((e) => e.exerciseId)).toEqual(['b', 'a'])
  expect(moveExercise(base, 1, 2)).toEqual(base)
})

test('sets and reps stay within limits', () => {
  expect(updateExercise(base, 0, { sets: 0, reps: 1000 }).exercises[0]).toMatchObject({ sets: 1, reps: 600 })
  expect(updateExercise(base, 0, { sets: 11 }).exercises[0]).toMatchObject({ sets: 10 })
})

test('adding uses 3 × 10, or 3 × 60 s for timed exercises', () => {
  expect(addTemplateExercise(base, 'c', 'weight').exercises[2]).toEqual({
    exerciseId: 'c',
    sets: 3,
    reps: 10,
    supersetGroup: null,
  })
  expect(addTemplateExercise(base, 'p', 'time').exercises[2]).toMatchObject({ reps: 60 })
})

test('removing an exercise breaks up a superset left with one exercise', () => {
  const t = { ...base, exercises: base.exercises.map((e) => ({ ...e, supersetGroup: 1 })) }
  expect(removeTemplateExercise(t, 0).exercises).toEqual([{ exerciseId: 'b', sets: 4, reps: 12, supersetGroup: null }])
})

test('last done is the latest finished workout from the template', () => {
  expect(lastDone([done('t1', 5), done('t1', 9), done('x', 20)], 't1')).toBe(9)
  expect(lastDone([{ templateId: 't1', startedAt: 30, finishedAt: null }], 't1')).toBeNull()
})

describe('nextTemplate', () => {
  const t = (id: string, createdAt: number): Template => ({ ...base, id, createdAt })

  test('a template never done comes first, oldest first', () => {
    expect(nextTemplate([t('b', 2), t('a', 1), t('c', 3)], [done('a', 10)])?.id).toBe('b')
  })

  test('otherwise the one done longest ago', () => {
    expect(nextTemplate([t('a', 1), t('b', 2)], [done('a', 10), done('b', 5)])?.id).toBe('b')
  })

  test('no templates, no suggestion', () => {
    expect(nextTemplate([], [])).toBeNull()
  })
})
