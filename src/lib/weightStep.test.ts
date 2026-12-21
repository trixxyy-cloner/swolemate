import { describe, expect, it } from 'vitest'
import { parseWeightSteps, roundKg } from './weightStep.ts'

describe('parseWeightSteps', () => {
  it('keeps known steps and drops the rest', () => {
    expect(parseWeightSteps({ bench: 2.5, curl: 1, row: 3, squat: '5' })).toEqual({ bench: 2.5, curl: 1 })
    expect(parseWeightSteps(undefined)).toEqual({})
  })
})

describe('roundKg', () => {
  it('removes floating point noise', () => {
    expect(roundKg(13.1 + 0.5 + 0.1)).toBe(13.7)
    expect(roundKg(13.75)).toBe(13.75)
  })
})
