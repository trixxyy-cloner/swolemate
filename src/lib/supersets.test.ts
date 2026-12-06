import { expect, test } from 'vitest'
import { normalizeGroups, toggleSupersetWithNext } from './supersets.ts'

const items = (...groups: (number | null)[]) => groups.map((supersetGroup) => ({ supersetGroup }))
const groupsOf = (list: { supersetGroup: number | null }[]) => list.map((i) => i.supersetGroup)

test('joins an exercise with the next one', () => {
  expect(groupsOf(toggleSupersetWithNext(items(null, null, null), 0))).toEqual([1, 1, null])
})

test('a third exercise joins the existing superset', () => {
  expect(groupsOf(toggleSupersetWithNext(items(1, 1, null), 1))).toEqual([1, 1, 1])
})

test('toggling again splits the superset there', () => {
  expect(groupsOf(toggleSupersetWithNext(items(1, 1, 1), 0))).toEqual([null, 2, 2])
  expect(groupsOf(toggleSupersetWithNext(items(1, 1), 0))).toEqual([null, null])
})

test('the last exercise has no next one to join', () => {
  expect(groupsOf(toggleSupersetWithNext(items(null, null), 1))).toEqual([null, null])
})

test('a group left with one exercise is no superset', () => {
  expect(groupsOf(normalizeGroups(items(1, null, 2, 2)))).toEqual([null, null, 2, 2])
})

test('does not change the list it was given', () => {
  const list = items(null, null)
  toggleSupersetWithNext(list, 0)
  expect(groupsOf(list)).toEqual([null, null])
})
