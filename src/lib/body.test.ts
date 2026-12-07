import { describe, expect, it } from 'vitest'
import { latestMeasures, parseBodyDay, trend, weightChange, type BodyDay } from './body.ts'

const day = (date: string, weight: number | null, measures: BodyDay['measures'] = {}): BodyDay => ({ date, weight, measures })

describe('parseBodyDay', () => {
  it('reads weight and measurements', () => {
    expect(parseBodyDay('2026-12-07', { weight: 82.4, measures: { waist: 84 } })).toEqual(day('2026-12-07', 82.4, { waist: 84 }))
  })

  it('drops broken values but keeps the rest, and skips a day with nothing left', () => {
    expect(parseBodyDay('2026-12-07', { weight: 'x', measures: { waist: 84, arm: -1, ear: 5 } })).toEqual(
      day('2026-12-07', null, { waist: 84 }),
    )
    expect(parseBodyDay('2026-12-07', { weight: 5000 })).toBeNull()
    expect(parseBodyDay('nope', { weight: 80 })).toBeNull()
    expect(parseBodyDay('2026-12-07', null)).toBeNull()
  })
})

describe('trend', () => {
  it('averages the weighings of the last 7 days, oldest first', () => {
    const days = [day('2026-12-08', 83), day('2026-12-01', 80), day('2026-12-02', 82)]
    expect(trend(days)).toEqual([
      { date: '2026-12-01', weight: 80, average: 80 },
      { date: '2026-12-02', weight: 82, average: 81 },
      // 1 December is 7 days back and no longer counts.
      { date: '2026-12-08', weight: 83, average: 82.5 },
    ])
  })

  it('ignores days with only measurements', () => {
    expect(trend([day('2026-12-01', null, { waist: 80 })])).toEqual([])
  })
})

describe('weightChange', () => {
  const points = trend([day('2026-11-20', 80), day('2026-11-28', 81), day('2026-12-05', 82)])

  it('compares the trend with a week earlier', () => {
    expect(weightChange(points, '2026-12-05')).toBe(1)
  })

  it('is unknown without a weighing in both weeks', () => {
    expect(weightChange(points, '2026-11-20')).toBeNull()
    expect(weightChange(points, '2026-12-31')).toBeNull()
    expect(weightChange([], '2026-12-05')).toBeNull()
  })
})

describe('latestMeasures', () => {
  it('gives the latest value and the change since the one before', () => {
    const days = [day('2026-12-01', 80, { waist: 84 }), day('2026-11-01', 80, { waist: 86, arm: 36 })]
    expect(latestMeasures(days)).toEqual([
      { key: 'waist', label: 'Midja', value: 84, change: -2, date: '2026-12-01' },
      { key: 'arm', label: 'Arm', value: 36, change: null, date: '2026-11-01' },
    ])
  })
})
