import { Bytes } from 'firebase/firestore'
import { describe, expect, it } from 'vitest'
import { fitWithin, newestFirst, parsePhoto, timeBetween, type Photo } from './photos.ts'

const photo = (id: string, date: string, createdAt = 0): Photo => ({ id, date, thumb: '', createdAt })

describe('parsePhoto', () => {
  const thumb = Bytes.fromBase64String('AAEC')

  it('turns the stored bytes into an image source', () => {
    expect(parsePhoto('a', { date: '2026-12-27', thumb, createdAt: 5 })).toEqual({
      id: 'a',
      date: '2026-12-27',
      thumb: 'data:image/jpeg;base64,AAEC',
      createdAt: 5,
    })
  })

  it('rejects one without a day or a picture', () => {
    expect(parsePhoto('a', { date: 'idag', thumb })).toBeNull()
    expect(parsePhoto('a', { date: '2026-12-27', thumb: 'text' })).toBeNull()
  })
})

describe('newestFirst', () => {
  it('sorts by day, then by when it was added', () => {
    const photos = [photo('old', '2026-01-01', 9), photo('first', '2026-12-27', 1), photo('second', '2026-12-27', 2)]
    expect(newestFirst(photos).map((p) => p.id)).toEqual(['second', 'first', 'old'])
  })
})

describe('fitWithin', () => {
  it('shrinks the longest side and keeps the shape', () => {
    expect(fitWithin(3000, 4000, 1280)).toEqual({ width: 960, height: 1280 })
    expect(fitWithin(4000, 3000, 1280)).toEqual({ width: 1280, height: 960 })
  })

  it('never enlarges', () => {
    expect(fitWithin(300, 400, 1280)).toEqual({ width: 300, height: 400 })
  })
})

describe('timeBetween', () => {
  it('counts days first and then weeks, in either order', () => {
    expect(timeBetween('2026-12-27', '2026-12-27')).toBe('Samma dag')
    expect(timeBetween('2026-12-26', '2026-12-27')).toBe('1 dag')
    expect(timeBetween('2026-12-27', '2026-12-14')).toBe('13 dagar')
    expect(timeBetween('2026-10-04', '2026-12-27')).toBe('12 veckor')
  })
})
