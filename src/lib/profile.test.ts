import { describe, expect, test, vi } from 'vitest'

// The pure functions need no Firebase connection; this keeps the test from starting one.
vi.mock('./firebase.ts', () => ({ db: {} }))

const { DEFAULT_PROFILE, LIMITS, formatGoal, parseGoalInput, parseProfile, readGoalInput } = await import('./profile.ts')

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

  test('the rest timer is on until turned off', () => {
    expect(parseProfile({}).restTimer).toBe(true)
    expect(parseProfile({ restTimer: false }).restTimer).toBe(false)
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

describe('readGoalInput', () => {
  test('an empty optional goal clears it', () => {
    expect(readGoalInput('  ', LIMITS.weight, true)).toEqual({ ok: true, value: null })
  })

  test('an empty required goal is rejected', () => {
    expect(readGoalInput('', LIMITS.protein, false)).toEqual({ ok: false })
  })

  test('a valid value is saved, an invalid one rejected', () => {
    expect(readGoalInput('180', LIMITS.protein, false)).toEqual({ ok: true, value: 180 })
    expect(readGoalInput('abc', LIMITS.weight, true)).toEqual({ ok: false })
  })
})

describe('formatGoal', () => {
  test('uses a decimal comma and shows nothing for no goal', () => {
    expect(formatGoal(82.5)).toBe('82,5')
    expect(formatGoal(180)).toBe('180')
    expect(formatGoal(null)).toBe('')
  })
})
