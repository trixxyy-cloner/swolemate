import { expect, test } from 'vitest'
import { platesPerSide } from './plates.ts'

test('loads the heaviest plates first', () => {
  expect(platesPerSide(100)).toEqual({ plates: [25, 15], leftover: 0 })
  expect(platesPerSide(142.5)).toEqual({ plates: [25, 25, 10, 1.25], leftover: 0 })
})

test('an empty bar has no plates', () => {
  expect(platesPerSide(20)).toEqual({ plates: [], leftover: 0 })
})

test('a weight below the bar shows the bar without complaining', () => {
  expect(platesPerSide(10)).toEqual({ plates: [], leftover: 0 })
})

test('what cannot be loaded is reported as leftover', () => {
  expect(platesPerSide(21)).toEqual({ plates: [], leftover: 1 })
  expect(platesPerSide(23)).toEqual({ plates: [1.25], leftover: 0.5 })
})
