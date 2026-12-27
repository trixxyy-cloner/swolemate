import { Bytes } from 'firebase/firestore'
import { keyToTime } from './dates.ts'
import { t } from './i18n.ts'
import { isRecord } from './templates.ts'

/** A progress photo in the list. The full picture is stored apart, so the list stays light. */
export type Photo = { id: string; date: string; thumb: string; createdAt: number }

const DAY_MS = 24 * 60 * 60 * 1000

/** Stored bytes as something an <img> can show, or null if it is no picture. */
export function toImageSrc(bytes: unknown): string | null {
  return bytes instanceof Bytes ? `data:image/jpeg;base64,${bytes.toBase64()}` : null
}

export function parsePhoto(id: string, data: unknown): Photo | null {
  if (!isRecord(data) || typeof data.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(data.date)) return null
  const thumb = toImageSrc(data.thumb)
  if (thumb === null) return null
  return { id, date: data.date, thumb, createdAt: typeof data.createdAt === 'number' ? data.createdAt : 0 }
}

export function newestFirst(photos: Photo[]): Photo[] {
  return [...photos].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt)
}

/** The size that fits within `max` on its longest side; a smaller picture is never enlarged. */
export function fitWithin(width: number, height: number, max: number): { width: number; height: number } {
  const scale = Math.min(1, max / Math.max(width, height))
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) }
}

/** The time between two days, whichever comes first: "3 dagar" or "12 veckor". */
export function timeBetween(a: string, b: string): string {
  const days = Math.round(Math.abs(keyToTime(a) - keyToTime(b)) / DAY_MS)
  if (days === 0) return t('Samma dag')
  if (days === 1) return t('1 dag')
  return days < 14 ? t('{n} dagar', { n: days }) : t('{n} veckor', { n: Math.floor(days / 7) })
}
