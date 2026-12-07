import { getLanguage, locale, t } from './i18n.ts'

const DAY_MS = 24 * 60 * 60 * 1000
const WEEKDAYS = {
  sv: ['i söndags', 'i måndags', 'i tisdags', 'i onsdags', 'i torsdags', 'i fredags', 'i lördags'],
  en: ['last Sunday', 'last Monday', 'last Tuesday', 'last Wednesday', 'last Thursday', 'last Friday', 'last Saturday'],
}
const MONTHS = {
  sv: ['jan', 'feb', 'mar', 'apr', 'maj', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
}

function startOfDay(time: number): number {
  const d = new Date(time)
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
}

/** "idag", "igår", "i torsdags", "för 2 veckor sedan" or "1 okt", counted in calendar days. */
export function relativeDay(then: number, now: number): string {
  // Rounding absorbs the hour a daylight saving switch adds or removes.
  const days = Math.round((startOfDay(now) - startOfDay(then)) / DAY_MS)
  if (days <= 0) return t('idag')
  if (days === 1) return t('igår')
  const date = new Date(then)
  if (days < 7) return WEEKDAYS[getLanguage()][date.getDay()]!
  if (days < 28) {
    const weeks = Math.floor(days / 7)
    return weeks === 1 ? t('för 1 vecka sedan') : t('för {n} veckor sedan', { n: weeks })
  }
  return shortDate(then)
}

/** "3 dec" */
export function shortDate(time: number): string {
  const date = new Date(time)
  return `${date.getDate()} ${MONTHS[getLanguage()][date.getMonth()]}`
}

/** Monday 00:00 of the week `now` falls in. */
export function weekStart(now: number): number {
  const d = new Date(now)
  const sinceMonday = (d.getDay() + 6) % 7
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() - sinceMonday).getTime()
}

export function workoutsThisWeek(workouts: { startedAt: number; finishedAt: number | null }[], now: number): number {
  const start = weekStart(now)
  return workouts.filter((w) => w.finishedAt !== null && w.startedAt >= start).length
}

/** "Söndag 6 december" */
export function todayLabel(now: number): string {
  const text = new Date(now).toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long' })
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/** The local calendar day as "2026-12-07", used as the id of a day's meals. */
export function dateKey(time: number): string {
  const d = new Date(time)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** Noon of that day: far enough from midnight that a daylight saving switch never changes the date. */
export function keyToTime(key: string): number {
  return new Date(`${key}T12:00:00`).getTime()
}

export function addDays(key: string, days: number): string {
  const d = new Date(keyToTime(key))
  d.setDate(d.getDate() + days)
  return dateKey(d.getTime())
}
