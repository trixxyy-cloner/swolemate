import { describe, expect, it } from 'vitest'
import { checklist, parseSupplement, parseSupplementDay, type Supplement } from './supplements.ts'

const creatine: Supplement = { id: 'c', name: 'Kreatin', dose: '5 g', createdAt: 1 }
const vitaminD: Supplement = { id: 'd', name: 'D-vitamin', dose: '', createdAt: 2 }

describe('parseSupplement', () => {
  it('trims the texts and lets the dose be missing', () => {
    expect(parseSupplement('c', { name: ' Kreatin ', dose: ' 5 g ', createdAt: 1 })).toEqual(creatine)
    expect(parseSupplement('d', { name: 'D-vitamin', createdAt: 2 })).toEqual(vitaminD)
  })

  it('rejects one without a name', () => {
    expect(parseSupplement('x', { name: '  ' })).toBeNull()
    expect(parseSupplement('x', null)).toBeNull()
  })
})

describe('parseSupplementDay', () => {
  it('keeps only what is ticked', () => {
    expect(parseSupplementDay('2026-12-27', { taken: { c: true, d: false, e: 'yes' } })).toEqual({ date: '2026-12-27', taken: ['c'] })
    expect(parseSupplementDay('2026-12-27', {})).toEqual({ date: '2026-12-27', taken: [] })
  })

  it('rejects an id that is not a day', () => {
    expect(parseSupplementDay('today', { taken: {} })).toBeNull()
  })
})

describe('checklist', () => {
  const days = [{ date: '2026-12-27', taken: ['c', 'removed'] }]

  it('shows the ticks of that day, oldest supplement first', () => {
    expect(checklist([vitaminD, creatine], days, '2026-12-27')).toEqual([
      { supplement: creatine, taken: true },
      { supplement: vitaminD, taken: false },
    ])
  })

  it('starts every day unticked', () => {
    expect(checklist([creatine], days, '2026-12-28')).toEqual([{ supplement: creatine, taken: false }])
  })
})
