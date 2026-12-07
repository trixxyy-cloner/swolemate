import { addDays } from './dates.ts'
import { decimal } from './i18n.ts'
import { LIMITS } from './profile.ts'
import { isRecord } from './templates.ts'

export const MEASURES = [
  { key: 'waist', label: 'Midja' },
  { key: 'chest', label: 'Bröst' },
  { key: 'arm', label: 'Arm' },
  { key: 'thigh', label: 'Lår' },
] as const
export type Measure = (typeof MEASURES)[number]['key']

export const MEASURE_LIMITS = [10, 250] as const

/** Weight in kg and measurements in cm of one day; at least one value is set. */
export type BodyDay = { date: string; weight: number | null; measures: Partial<Record<Measure, number>> }

export type TrendPoint = { date: string; weight: number; average: number }

function numberIn(value: unknown, [min, max]: readonly [number, number]): number | null {
  return typeof value === 'number' && value >= min && value <= max ? value : null
}

export function parseBodyDay(id: string, data: unknown): BodyDay | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(id) || !isRecord(data)) return null
  const weight = numberIn(data.weight, LIMITS.weight)
  const raw = isRecord(data.measures) ? data.measures : {}
  const measures: BodyDay['measures'] = {}
  for (const { key } of MEASURES) {
    const value = numberIn(raw[key], MEASURE_LIMITS)
    if (value !== null) measures[key] = value
  }
  return weight === null && Object.keys(measures).length === 0 ? null : { date: id, weight, measures }
}

function round1(n: number): number {
  return Math.round(n * 10) / 10
}

/** Each weighing with the mean of the 7 days up to it, which evens out water and meals. Oldest first. */
export function trend(days: BodyDay[]): TrendPoint[] {
  const weighed = days
    .flatMap(({ date, weight }) => (weight === null ? [] : [{ date, weight }]))
    .sort((a, b) => a.date.localeCompare(b.date))
  return weighed.map(({ date, weight }) => {
    const from = addDays(date, -6)
    const recent = weighed.filter((d) => d.date >= from && d.date <= date)
    return { date, weight, average: recent.reduce((total, d) => total + d.weight, 0) / recent.length }
  })
}

/** The latest point of the 7 days up to and including `date`. */
export function trendAt(points: TrendPoint[], date: string): TrendPoint | null {
  const from = addDays(date, -6)
  return points.findLast((p) => p.date >= from && p.date <= date) ?? null
}

/** How much the trend moved in a week, in kg; null when either week has no weighing. */
export function weightChange(points: TrendPoint[], date: string): number | null {
  const now = trendAt(points, date)
  const before = trendAt(points, addDays(date, -7))
  return now && before ? round1(now.average - before.average) : null
}

export type LatestMeasure = { key: Measure; label: (typeof MEASURES)[number]['label']; value: number; change: number | null; date: string }

export function latestMeasures(days: BodyDay[]): LatestMeasure[] {
  const newest = [...days].sort((a, b) => b.date.localeCompare(a.date))
  return MEASURES.flatMap(({ key, label }) => {
    const [latest, before] = newest.flatMap(({ date, measures }) => {
      const value = measures[key]
      return value === undefined ? [] : [{ date, value }]
    })
    if (!latest) return []
    return [{ key, label, value: latest.value, change: before ? round1(latest.value - before.value) : null, date: latest.date }]
  })
}

/** "82,4" */
export function formatDecimal(n: number): string {
  return decimal(round1(n))
}

/** "+0,3", "−1,2" or "±0" */
export function formatChange(n: number): string {
  if (n === 0) return '±0'
  return `${n > 0 ? '+' : '−'}${formatDecimal(Math.abs(n))}`
}
