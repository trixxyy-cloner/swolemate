import { afterEach, describe, expect, it } from 'vitest'
import { EN } from '../data/en.ts'
import { library } from '../data/exercises.ts'
import { relativeDay, shortDate, todayLabel } from './dates.ts'
import { formatWhole, parseFoodDatabase } from './foods.ts'
import { decimal, setLanguage, t } from './i18n.ts'
import { formatSets } from './workout.ts'

afterEach(() => setLanguage('sv'))

describe('t', () => {
  it('gives the Swedish key or its translation, with values filled in', () => {
    expect(t('{n} av {total} set', { n: 1, total: 3 })).toBe('1 av 3 set')
    setLanguage('en')
    expect(t('{n} av {total} set', { n: 1, total: 3 })).toBe('1 of 3 sets')
  })

  it('does not treat a filled-in value as a placeholder or a pattern', () => {
    expect(t('Ta bort {name}?', { name: '$& {name}' })).toBe('Ta bort $& {name}?')
  })

  it('has the same placeholders in both languages', () => {
    const placeholders = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort()
    for (const [sv, en] of Object.entries(EN)) expect(placeholders(en), sv).toEqual(placeholders(sv))
  })
})

describe('English', () => {
  const now = new Date(2026, 11, 7, 12).getTime()
  const daysAgo = (n: number) => new Date(2026, 11, 7 - n, 12).getTime()

  it('writes dates and numbers the English way', () => {
    setLanguage('en')
    expect([0, 1, 4, 7, 15].map((n) => relativeDay(daysAgo(n), now))).toEqual([
      'today',
      'yesterday',
      'last Thursday',
      '1 week ago',
      '2 weeks ago',
    ])
    expect(shortDate(now)).toBe('7 Dec')
    expect(todayLabel(now)).toMatch(/^Monday,? 7 December$/)
    expect(formatWhole(2500)).toBe('2,500')
    expect(decimal(82.4)).toBe('82.4')
    expect(formatSets([{ weight: 0, reps: 8, rpe: null, warmup: false }], 'bodyweight')).toBe('Bodyweight × 8')
  })

  it('keeps the exercise ids, so logged workouts still match', () => {
    const swedish = library('sv')
    const english = library('en')
    expect(english.map((e) => e.id)).toEqual(swedish.map((e) => e.id))
    expect(english.find((e) => e.id === 'lib-bankpress')?.name).toBe('Bench press')
    expect(english.filter((e) => /[åäö]/i.test(e.name))).toEqual([])
    expect(new Set(english.map((e) => e.name)).size).toBe(english.length)
  })

  it('reads the English food names', () => {
    const file = { version: '1', foods: [[553, 'Banan', 95, 1.1, 21.3, 0.1, 'Banana']] }
    expect(parseFoodDatabase(file, 'en').foods[0]).toMatchObject({ id: 'slv-553', name: 'Banana' })
    expect(parseFoodDatabase(file, 'sv').foods[0]).toMatchObject({ id: 'slv-553', name: 'Banan' })
  })
})
