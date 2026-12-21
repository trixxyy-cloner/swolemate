import type { BodyDay } from './body.ts'
import { dateKey } from './dates.ts'
import { formatWhole } from './foods.ts'
import { decimal, t, type TextKey } from './i18n.ts'
import { LIMITS } from './profile.ts'
import { isRecord } from './templates.ts'

export const LEVELS = ['light', 'medium', 'hard'] as const
export type Level = (typeof LEVELS)[number]
export const LEVEL_LABELS = { light: 'Lätt', medium: 'Medel', hard: 'Svår' } as const satisfies Record<Level, TextKey>

/** What the machine shows, or only a level where there is nothing to read off. */
export type Effort =
  | { kind: 'speed'; kmh: number; incline: number }
  | { kind: 'watts'; watts: number }
  | { kind: 'level'; level: Level }

export const CARDIO_LIMITS = {
  minutes: [1, 600],
  kmh: [1, 25],
  incline: [0, 30],
  watts: [10, 600],
} as const

/** The effort each level fills in. */
type Presets = Record<Level, Effort>

const speeds = (light: number, medium: number, hard: number, incline: number): Presets => ({
  light: { kind: 'speed', kmh: light, incline },
  medium: { kind: 'speed', kmh: medium, incline },
  hard: { kind: 'speed', kmh: hard, incline },
})

const LEVEL_ONLY: Presets = {
  light: { kind: 'level', level: 'light' },
  medium: { kind: 'level', level: 'medium' },
  hard: { kind: 'level', level: 'hard' },
}

type Activity = {
  id: string
  label: TextKey
  presets: Presets
  /** Times the energy used at rest (MET), for activities with only a level. */
  met?: Record<Level, number>
}

export const ACTIVITIES = [
  { id: 'treadmill', label: 'Löpband', presets: speeds(5.5, 8, 11, 1) },
  { id: 'walk', label: 'Promenad', presets: speeds(4, 5, 6, 0) },
  { id: 'run', label: 'Löpning ute', presets: speeds(8, 10, 12, 0) },
  {
    id: 'bike',
    label: 'Motionscykel',
    presets: {
      light: { kind: 'watts', watts: 75 },
      medium: { kind: 'watts', watts: 125 },
      hard: { kind: 'watts', watts: 175 },
    },
  },
  { id: 'cycling', label: 'Cykling ute', presets: LEVEL_ONLY, met: { light: 6.8, medium: 8, hard: 10 } },
  { id: 'rower', label: 'Roddmaskin', presets: LEVEL_ONLY, met: { light: 4.8, medium: 7, hard: 8.5 } },
  { id: 'elliptical', label: 'Crosstrainer', presets: LEVEL_ONLY, met: { light: 5, medium: 7, hard: 9 } },
  { id: 'rope', label: 'Hopprep', presets: LEVEL_ONLY, met: { light: 8.8, medium: 11.8, hard: 12.3 } },
] as const satisfies readonly Activity[]

export type ActivityId = (typeof ACTIVITIES)[number]['id']

export type CardioSession = {
  id: string
  activity: ActivityId
  at: number
  minutes: number
  effort: Effort
  /** Body weight at the time, so an old session keeps its energy when the weight changes. */
  weightKg: number
}

export function activityOf(id: ActivityId): Activity {
  return ACTIVITIES.find((a) => a.id === id)!
}

/** From here on people run rather than walk, which takes more oxygen at the same speed. */
const RUNNING_KMH = 7

/** Oxygen use in ml per kg and minute: the ACSM equations for speed and watts, 3.5 per MET otherwise. */
function oxygen(activity: ActivityId, effort: Effort, weightKg: number): number {
  switch (effort.kind) {
    case 'speed': {
      const metresPerMinute = (effort.kmh * 1000) / 60
      const grade = effort.incline / 100
      return effort.kmh >= RUNNING_KMH
        ? 0.2 * metresPerMinute + 0.9 * metresPerMinute * grade + 3.5
        : 0.1 * metresPerMinute + 1.8 * metresPerMinute * grade + 3.5
    }
    case 'watts':
      return (10.8 * effort.watts) / weightKg + 7
    case 'level':
      return 3.5 * (activityOf(activity).met?.[effort.level] ?? 0)
  }
}

export function cardioKcal({ activity, effort, minutes, weightKg }: Omit<CardioSession, 'id' | 'at'>): number {
  // One litre of oxygen gives about 5 kcal.
  return (oxygen(activity, effort, weightKg) * weightKg * 5 * minutes) / 1000
}

function inRange(value: unknown, [min, max]: readonly [number, number]): value is number {
  return typeof value === 'number' && value >= min && value <= max
}

function parseEffort(data: unknown, kind: Effort['kind']): Effort | null {
  if (!isRecord(data) || data.kind !== kind) return null
  if (kind === 'speed') {
    const { kmh, incline } = data
    return inRange(kmh, CARDIO_LIMITS.kmh) && inRange(incline, CARDIO_LIMITS.incline) ? { kind, kmh, incline } : null
  }
  if (kind === 'watts') return inRange(data.watts, CARDIO_LIMITS.watts) ? { kind, watts: data.watts } : null
  const level = LEVELS.find((l) => l === data.level)
  return level ? { kind, level } : null
}

export function parseCardio(id: string, data: unknown): CardioSession | null {
  if (!isRecord(data) || typeof data.at !== 'number') return null
  const activity = ACTIVITIES.find((a) => a.id === data.activity)
  if (!activity || !inRange(data.minutes, CARDIO_LIMITS.minutes) || !inRange(data.weightKg, LIMITS.weight)) return null
  const effort = parseEffort(data.effort, activity.presets.light.kind)
  return effort && { id, activity: activity.id, at: data.at, minutes: data.minutes, effort, weightKg: data.weightKg }
}

/** The latest weight up to `date`, or the first one after it; null when none was ever logged. */
export function weightOn(body: BodyDay[], date: string): number | null {
  const weighed = body.filter((d) => d.weight !== null).sort((a, b) => a.date.localeCompare(b.date))
  return (weighed.findLast((d) => d.date <= date) ?? weighed[0])?.weight ?? null
}

export function cardioTotals(sessions: CardioSession[]): { minutes: number; kcal: number } {
  return {
    minutes: sessions.reduce((total, s) => total + s.minutes, 0),
    kcal: sessions.reduce((total, s) => total + cardioKcal(s), 0),
  }
}

/** "30 min, ≈ 380 kcal" */
export function formatCardio({ minutes, kcal }: { minutes: number; kcal: number }): string {
  return t('{min} min, ≈ {kcal} kcal', { min: decimal(Math.round(minutes * 10) / 10), kcal: formatWhole(kcal) })
}

export function cardioOn(sessions: CardioSession[], date: string): CardioSession[] {
  return sessions.filter((s) => dateKey(s.at) === date)
}
