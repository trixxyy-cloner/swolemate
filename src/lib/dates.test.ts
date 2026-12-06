import { describe, expect, test } from 'vitest'
import { relativeDay, shortDate, todayLabel, weekStart, workoutsThisWeek } from './dates.ts'

// Sunday 6 December 2026, noon.
const now = new Date(2026, 11, 6, 12).getTime()
const day = (d: number, m = 11, h = 9) => new Date(2026, m, d, h).getTime()

describe('relativeDay', () => {
  test('today and yesterday', () => {
    expect(relativeDay(day(6, 11, 7), now)).toBe('idag')
    expect(relativeDay(day(5, 11, 23), now)).toBe('igår')
  })

  test('within the last week by weekday', () => {
    expect(relativeDay(day(3), now)).toBe('i torsdags')
    expect(relativeDay(day(30, 10), now)).toBe('i måndags')
  })

  test('weeks ago, then the date', () => {
    expect(relativeDay(day(29, 10), now)).toBe('för 1 vecka sedan')
    expect(relativeDay(day(20, 10), now)).toBe('för 2 veckor sedan')
    expect(relativeDay(day(1, 9), now)).toBe('1 okt')
  })
})

test('the week starts on Monday at midnight', () => {
  expect(weekStart(now)).toBe(new Date(2026, 10, 30).getTime())
})

test('counts finished workouts started this week', () => {
  const w = (startedAt: number) => ({ startedAt, finishedAt: startedAt + 1 })
  expect(workoutsThisWeek([w(day(6)), w(day(30, 10)), w(day(29, 10))], now)).toBe(2)
})

test('today written out, capitalized', () => {
  expect(todayLabel(now)).toBe('Söndag 6 december')
})

test('a short date for chart axes', () => {
  expect(shortDate(day(3))).toBe('3 dec')
})
