import { describe, expect, it, vi } from 'vitest'

vi.mock('./firebase.ts', () => ({ db: {} }))

const { ACTIVITIES, LEVELS, cardioKcal, parseCardio, weightOn } = await import('./cardio.ts')

const speed = (kmh: number, incline: number) => ({ kind: 'speed', kmh, incline }) as const

describe('cardioKcal', () => {
  const treadmill = (kmh: number, incline: number) =>
    Math.round(cardioKcal({ activity: 'treadmill', effort: speed(kmh, incline), minutes: 30, weightKg: 80 }))

  it('follows speed and incline on the treadmill', () => {
    expect(treadmill(5, 0)).toBe(142)
    expect(treadmill(5, 5)).toBe(232)
    expect(treadmill(10, 0)).toBe(442)
  })

  it('uses watts on the bike', () => {
    // (10.8 × 125 / 75 + 7) × 75 × 5 × 60 / 1000
    expect(cardioKcal({ activity: 'bike', effort: { kind: 'watts', watts: 125 }, minutes: 60, weightKg: 75 })).toBeCloseTo(562.5)
  })

  it('uses the standard value of the level elsewhere', () => {
    expect(cardioKcal({ activity: 'rower', effort: { kind: 'level', level: 'medium' }, minutes: 60, weightKg: 80 })).toBeCloseTo(588)
  })

  it('takes more energy for every harder level', () => {
    for (const { id, presets } of ACTIVITIES) {
      const kcal = LEVELS.map((l) => cardioKcal({ activity: id, effort: presets[l], minutes: 30, weightKg: 80 }))
      expect(kcal, id).toEqual([...kcal].sort((a, b) => a - b))
      expect(kcal[0], id).toBeGreaterThan(0)
    }
  })
})

describe('parseCardio', () => {
  const stored = { activity: 'treadmill', at: 1, minutes: 30, weightKg: 80, effort: speed(8, 1) }

  it('reads a stored session', () => {
    expect(parseCardio('a', stored)).toEqual({ id: 'a', ...stored })
  })

  it('drops unknown activities, bad values and an effort of the wrong kind', () => {
    expect(parseCardio('a', { ...stored, activity: 'golf' })).toBeNull()
    expect(parseCardio('a', { ...stored, minutes: 0 })).toBeNull()
    expect(parseCardio('a', { ...stored, effort: speed(99, 1) })).toBeNull()
    expect(parseCardio('a', { ...stored, effort: { kind: 'watts', watts: 100 } })).toBeNull()
  })
})

describe('weightOn', () => {
  const day = (date: string, weight: number | null) => ({ date, weight, measures: {} })

  it('takes the latest weight up to the day, else the first after it', () => {
    const body = [day('2026-12-10', 81), day('2026-12-01', 82), day('2026-12-12', null)]
    expect(weightOn(body, '2026-12-05')).toBe(82)
    expect(weightOn(body, '2026-12-20')).toBe(81)
    expect(weightOn(body, '2026-11-01')).toBe(82)
    expect(weightOn([], '2026-12-05')).toBeNull()
  })
})
