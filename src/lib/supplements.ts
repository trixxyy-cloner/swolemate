import { isRecord } from './templates.ts'

/** Something taken every day, such as creatine. The dose is free text: "5 g", "1 tablett" or empty. */
export type Supplement = { id: string; name: string; dose: string; createdAt: number }

/** The ids of what was taken on one day. */
export type SupplementDay = { date: string; taken: string[] }

export const NAME_MAX = 60
export const DOSE_MAX = 30

export function parseSupplement(id: string, data: unknown): Supplement | null {
  if (!isRecord(data) || typeof data.name !== 'string' || data.name.trim() === '') return null
  return {
    id,
    name: data.name.trim(),
    dose: typeof data.dose === 'string' ? data.dose.trim() : '',
    createdAt: typeof data.createdAt === 'number' ? data.createdAt : 0,
  }
}

export function parseSupplementDay(id: string, data: unknown): SupplementDay | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(id) || !isRecord(data)) return null
  const taken = isRecord(data.taken) ? data.taken : {}
  return { date: id, taken: Object.keys(taken).filter((key) => taken[key] === true) }
}

export type ChecklistRow = { supplement: Supplement; taken: boolean }

/** The list as it looks on `date`, in the order the supplements were added. */
export function checklist(supplements: Supplement[], days: SupplementDay[], date: string): ChecklistRow[] {
  const taken = days.find((d) => d.date === date)?.taken ?? []
  return [...supplements]
    .sort((a, b) => a.createdAt - b.createdAt)
    .map((supplement) => ({ supplement, taken: taken.includes(supplement.id) }))
}
