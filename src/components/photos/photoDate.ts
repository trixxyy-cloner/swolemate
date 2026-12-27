import { keyToTime, shortDate } from '../../lib/dates.ts'

/** "27 dec 2026": the year matters here, as photos are kept for a long time. */
export function photoDate(date: string): string {
  return `${shortDate(keyToTime(date))} ${date.slice(0, 4)}`
}
