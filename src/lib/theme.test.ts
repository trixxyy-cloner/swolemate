import { afterEach, describe, expect, test } from 'vitest'
import { readStoredTheme, resolveTheme, storeTheme } from './theme.ts'

describe('resolveTheme', () => {
  test('an explicit choice ignores the phone setting', () => {
    expect(resolveTheme('light', true)).toBe('light')
    expect(resolveTheme('dark', false)).toBe('dark')
  })

  test('system follows the phone setting', () => {
    expect(resolveTheme('system', true)).toBe('dark')
    expect(resolveTheme('system', false)).toBe('light')
  })
})

describe('stored theme', () => {
  const values = new Map<string, string>()
  globalThis.localStorage = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
  } as Storage

  afterEach(() => values.clear())

  test('defaults to system when nothing is stored', () => {
    expect(readStoredTheme()).toBe('system')
  })

  test('reads back a stored choice', () => {
    storeTheme('dark')
    expect(readStoredTheme()).toBe('dark')
  })

  test('ignores a garbage stored value', () => {
    values.set('swolemate.theme', 'blue')
    expect(readStoredTheme()).toBe('system')
  })
})
