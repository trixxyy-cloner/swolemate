import { describe, expect, it } from 'vitest'
import {
  copyEntries,
  entryNutrients,
  formatAmount,
  isTrainingDay,
  mealAt,
  parseMealDay,
  progressPercent,
  quickAmounts,
  recentItems,
  type MealDay,
  type MealEntry,
} from './meals.ts'

const per = { kcal: 100, protein: 10, carbs: 5, fat: 2 }
const entry = (id: string, patch: Partial<MealEntry> = {}): MealEntry => ({
  id,
  meal: 'frukost',
  kind: 'food',
  refId: 'f1',
  name: 'Kvarg',
  per,
  amount: 250,
  createdAt: 1,
  ...patch,
})
const day = (date: string, entries: MealEntry[]): MealDay => ({ date, entries, trainingDay: null })

describe('entryNutrients', () => {
  it('counts foods per 100 g and recipes per portion', () => {
    expect(entryNutrients(entry('a')).kcal).toBe(250)
    expect(entryNutrients(entry('a', { kind: 'recipe', amount: 1.5 })).kcal).toBe(150)
  })
})

describe('formatAmount', () => {
  it('writes grams and portions in Swedish', () => {
    expect(formatAmount('food', 250)).toBe('250 g')
    expect(formatAmount('recipe', 1)).toBe('1 portion')
    expect(formatAmount('recipe', 1.5)).toBe('1,5 portioner')
  })
})

describe('quickAmounts', () => {
  const labels = (pack: number | null, last: number | null) => quickAmounts(pack, last).map((a) => a.label)

  it('offers half, all, last time and 100 g', () => {
    expect(labels(250, 180)).toEqual(['Halva, 125 g', 'Hela, 250 g', 'Som sist, 180 g', '100 g'])
  })

  it('offers the same amount only once', () => {
    expect(labels(200, 200)).toEqual(['Halva, 100 g', 'Hela, 200 g'])
    expect(labels(null, 100)).toEqual(['Som sist, 100 g'])
  })

  it('rounds half a package to whole grams', () => {
    expect(quickAmounts(125, null)[0]).toEqual({ label: 'Halva, 63 g', grams: 63 })
  })

  it('offers nothing when neither package nor last time is known', () => {
    expect(labels(null, null)).toEqual([])
  })
})

describe('parseMealDay', () => {
  it('reads entries oldest first and skips broken ones', () => {
    const { id: _a, ...a } = entry('a', { createdAt: 2 })
    const { id: _b, ...b } = entry('b', { createdAt: 1 })
    const parsed = parseMealDay('2026-12-07', { entries: { a, b, c: { name: 'X' }, d: null }, trainingDay: true })
    expect(parsed).toEqual({ date: '2026-12-07', entries: [entry('b', { createdAt: 1 }), entry('a', { createdAt: 2 })], trainingDay: true })
  })

  it('handles a day with only a training choice, and rejects odd ids', () => {
    expect(parseMealDay('2026-12-07', { trainingDay: false })).toEqual({ date: '2026-12-07', entries: [], trainingDay: false })
    expect(parseMealDay('nope', {})).toBeNull()
  })
})

describe('copyEntries', () => {
  it('gives the same ids when run twice, so a double tap makes one copy', () => {
    const source = day('2026-12-06', [entry('a'), entry('b')])
    const first = copyEntries(source, null, 100)
    const second = copyEntries(source, null, 200)
    expect(first.map((e) => e.id)).toEqual(second.map((e) => e.id))
    expect(new Set(first.map((e) => e.id)).size).toBe(2)
    expect(first[0]!.id).not.toBe('a')
  })

  it('does not grow the ids when a copy is copied day after day', () => {
    const [once] = copyEntries(day('2026-12-05', [entry('a')]), null, 1)
    const [twice] = copyEntries(day('2026-12-06', [once!]), null, 2)
    expect(twice!.id).toBe('2026-12-06_a')
  })

  it('can copy one meal and keeps the order', () => {
    const source = day('2026-12-06', [entry('a'), entry('b', { meal: 'lunch' }), entry('c')])
    const copied = copyEntries(source, 'frukost', 100)
    expect(copied.map((e) => e.id)).toEqual(['2026-12-06_a', '2026-12-06_c'])
    expect(copied[0]!.createdAt).toBeLessThan(copied[1]!.createdAt)
  })
})

describe('recentItems', () => {
  it('lists each food once, latest first, with the latest amount', () => {
    const days = [
      day('2026-12-06', [entry('b', { createdAt: 5, amount: 300 }), entry('c', { createdAt: 6, refId: 'f2', name: 'Havregryn' })]),
      day('2026-12-05', [entry('a', { createdAt: 2 })]),
    ]
    expect(recentItems(days, 10).map((e) => [e.refId, e.amount])).toEqual([['f2', 250], ['f1', 300]])
    expect(recentItems(days, 1)).toHaveLength(1)
  })
})

describe('isTrainingDay', () => {
  const at = new Date(2026, 11, 7, 18).getTime()

  it('follows the workouts of that day', () => {
    expect(isTrainingDay('2026-12-07', undefined, [{ startedAt: at }])).toBe(true)
    expect(isTrainingDay('2026-12-06', undefined, [{ startedAt: at }])).toBe(false)
  })

  it('lets a choice by hand win', () => {
    expect(isTrainingDay('2026-12-07', { ...day('2026-12-07', []), trainingDay: false }, [{ startedAt: at }])).toBe(false)
    expect(isTrainingDay('2026-12-07', { ...day('2026-12-07', []), trainingDay: true }, [])).toBe(true)
  })
})

describe('mealAt', () => {
  it('guesses the meal from the clock', () => {
    const at = (hour: number) => mealAt(new Date(2026, 11, 7, hour).getTime())
    expect([7, 12, 15, 18, 22].map(at)).toEqual(['frukost', 'lunch', 'mellanmal', 'middag', 'mellanmal'])
  })
})

describe('progressPercent', () => {
  it('stays within 0 and 100, also for a target of 0', () => {
    expect(progressPercent(50, 200)).toBe(25)
    expect(progressPercent(300, 200)).toBe(100)
    expect(progressPercent(0, 0)).toBe(0)
    expect(progressPercent(5, 0)).toBe(100)
  })
})
