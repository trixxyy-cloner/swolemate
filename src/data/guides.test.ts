import { expect, test } from 'vitest'
import { library } from './exercises.ts'
import { GUIDES } from './guides.ts'

test('every built-in exercise has a guide, and no guide is left without an exercise', () => {
  expect(Object.keys(GUIDES).sort()).toEqual(library('sv').map((e) => e.id).sort())
})

test('no text is empty', () => {
  expect(Object.values(GUIDES).flatMap((g) => [...g.sv, ...g.en]).filter((text) => text.trim() === '')).toEqual([])
})
