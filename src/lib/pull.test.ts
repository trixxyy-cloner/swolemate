import { describe, expect, it } from 'vitest'
import { pullDistance } from './pull.ts'

describe('pullDistance', () => {
  it('measures a pull down and ignores other movements', () => {
    const start = { x: 100, y: 100 }
    expect(pullDistance(start, { x: 110, y: 180 })).toBe(80)
    expect(pullDistance(start, { x: 200, y: 150 })).toBeNull()
    expect(pullDistance(start, { x: 100, y: 60 })).toBeNull()
  })
})
