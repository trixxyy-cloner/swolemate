import { describe, expect, test, vi } from 'vitest'

// The pure functions need no Firebase connection; this keeps the test from starting one.
vi.mock('./firebase.ts', () => ({ db: {} }))

const { DEFAULT_PROFILE, LIMITS, parseGoalInput, parseProfile } = await import('./profile.ts')

describe('parseProfile', () => {
  test('a missing document gives the defaults', () => {
    expect(parseProfile(undefined)).toEqual(DEFAULT_PROFILE)
  })

  test('keeps a valid theme and drops an unknown one', () => {
    expect(parseProfile({ theme: 'dark' }).theme).toBe('dark')
    expect(parseProfile({ theme: 'blue' }).theme).toBe('system')
  })

  test('fills missing targets from the defaults one by one', () => {
    expect(parseProfile({ targets: { protein: 180 } }).targets).toEqual({ ...DEFAULT_PROFILE.targets, protein: 180 })
  })

  test('drops a target of the wrong type or out of range', () => {
    expect(parseProfile({ targets: { protein: '180' } }).targets.protein).toBe(150)
    expect(parseProfile({ targets: { trainingKcal: 99999 } }).targets.trainingKcal).toBe(2500)
  })

  test('keeps a decimal goal weight', () => {
    expect(parseProfile({ goalWeightKg: 82.5 }).goalWeightKg).toBe(82.5)
  })

  test('only true turns on protein-only mode', () => {
    expect(parseProfile({ proteinOnly: 'yes' }).proteinOnly).toBe(false)
    expect(parseProfile({ proteinOnly: true }).proteinOnly).toBe(true)
  })
})

describe('parseGoalInput', () => {
  test('accepts a Swedish decimal comma', () => {
    expect(parseGoalInput('82,5', LIMITS.weight)).toBe(82.5)
  })

  test('ignores surrounding spaces', () => {
    expect(parseGoalInput(' 180 ', LIMITS.protein)).toBe(180)
  })

  test('rejects empty, text, negative and out-of-range input', () => {
    expect(parseGoalInput('', LIMITS.protein)).toBeNull()
    expect(parseGoalInput('abc', LIMITS.protein)).toBeNull()
    expect(parseGoalInput('-5', LIMITS.protein)).toBeNull()
    expect(parseGoalInput('99999', LIMITS.kcal)).toBeNull()
  })
})
